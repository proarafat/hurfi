<?php
// Hurfi Global — read-only MCP server (Streamable HTTP, stateless JSON responses) at https://hurfi.com/mcp
// Copied to public_html/api/mcp.php by scripts/site/hostinger.mjs; .htaccess routes /mcp here.
// It only reads the published site (the index.md copy of each page and llms.txt). No secrets, no writes.

declare(strict_types=1);

const MCP_VERSION = '1.0.0';
const MCP_PROTOCOLS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const MCP_SITE = 'https://hurfi.com';

$root = dirname(__DIR__);   // public_html

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
if ($method === 'OPTIONS') { http_response_code(204); exit; }
if ($method !== 'POST') {
    // No server-to-client stream: this server only answers requests.
    http_response_code(405);
    header('Allow: POST, OPTIONS');
    header('Content-Type: application/json');
    echo json_encode(['error' => 'Send MCP JSON-RPC messages with POST. Server card: ' . MCP_SITE . '/.well-known/mcp/server-card.json']);
    exit;
}

// Light rate limit: 120 requests per address per minute.
$private = dirname(__DIR__, 4) . '/hurfi-private';   // home folder, outside public_html
if (!is_dir($private)) @mkdir($private, 0750, true);
$ip = trim(explode(',', (string)($_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? ''))[0]);
$rf = $private . '/mcp-rate-' . substr(hash('sha256', $ip), 0, 16);
$now = time();
$hits = array_filter(array_map('intval', @file($rf, FILE_IGNORE_NEW_LINES) ?: []), fn($t) => $t > $now - 60);
if (count($hits) >= 120) { http_response_code(429); header('Retry-After: 60'); exit; }
$hits[] = $now;
@file_put_contents($rf, implode("\n", $hits), LOCK_EX);

$raw = file_get_contents('php://input', false, null, 0, 1000000);
$msg = json_decode((string)$raw, true);
if (!is_array($msg)) { mcp_send(mcp_error(null, -32700, 'Parse error')); }

$batch = array_is_list($msg) && $msg !== [];
$replies = [];
foreach ($batch ? $msg : [$msg] as $m) {
    $r = mcp_handle(is_array($m) ? $m : [], $root);
    if ($r !== null) $replies[] = $r;
}
if (!$replies) { http_response_code(202); exit; }   // notifications only
mcp_send($batch ? $replies : $replies[0]);

// ---------------------------------------------------------------------------------------------

function mcp_send($payload): void
{
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function mcp_error($id, int $code, string $message): array
{
    return ['jsonrpc' => '2.0', 'id' => $id, 'error' => ['code' => $code, 'message' => $message]];
}

function mcp_result($id, array $result): array
{
    return ['jsonrpc' => '2.0', 'id' => $id, 'result' => $result];
}

function mcp_tools(): array
{
    $lang = ['type' => 'string', 'enum' => ['en', 'zh'], 'description' => 'en = English pages (/en/...), zh = Simplified Chinese pages (root). Default en.'];
    return [
        [
            'name' => 'get_company_overview',
            'title' => 'Hurfi Global overview',
            'description' => 'What Hurfi Global is, its services, prices, contact details and the main pages of hurfi.com (the site\'s llms.txt).',
            'inputSchema' => ['type' => 'object', 'properties' => new stdClass()],
            'annotations' => ['readOnlyHint' => true, 'openWorldHint' => false],
        ],
        [
            'name' => 'search_site',
            'title' => 'Search hurfi.com',
            'description' => 'Full-text search of every page on hurfi.com (services, industries, cities, insights). Returns titles, URLs and matching snippets.',
            'inputSchema' => ['type' => 'object', 'properties' => [
                'query' => ['type' => 'string', 'description' => 'Words to search for, e.g. "Google Ads pricing" or "CBAM"'],
                'lang' => $lang,
                'limit' => ['type' => 'integer', 'minimum' => 1, 'maximum' => 20, 'description' => 'Most results to return. Default 8.'],
            ], 'required' => ['query']],
            'annotations' => ['readOnlyHint' => true, 'openWorldHint' => false],
        ],
        [
            'name' => 'get_page',
            'title' => 'Read a hurfi.com page',
            'description' => 'The full text of one hurfi.com page as Markdown, by URL or path, e.g. /en/services/seo/ or https://hurfi.com/services/green-export-marketing/.',
            'inputSchema' => ['type' => 'object', 'properties' => [
                'url' => ['type' => 'string', 'description' => 'Page URL or path on hurfi.com'],
            ], 'required' => ['url']],
            'annotations' => ['readOnlyHint' => true, 'openWorldHint' => false],
        ],
    ];
}

function mcp_handle(array $m, string $root): ?array
{
    $id = $m['id'] ?? null;
    $method = (string)($m['method'] ?? '');
    $params = is_array($m['params'] ?? null) ? $m['params'] : [];
    if (!array_key_exists('id', $m)) return null;   // notification (e.g. notifications/initialized)
    if (($m['jsonrpc'] ?? '') !== '2.0' || $method === '') return mcp_error($id, -32600, 'Invalid request');

    switch ($method) {
        case 'initialize':
            $want = (string)($params['protocolVersion'] ?? '');
            return mcp_result($id, [
                'protocolVersion' => in_array($want, MCP_PROTOCOLS, true) ? $want : MCP_PROTOCOLS[0],
                'capabilities' => ['tools' => ['listChanged' => false]],
                'serverInfo' => ['name' => 'hurfi-global', 'title' => 'Hurfi Global', 'version' => MCP_VERSION, 'websiteUrl' => MCP_SITE],
                'instructions' => 'Read-only access to hurfi.com, the site of Hurfi Global (export marketing for Chinese manufacturers: websites, SEO, Google Ads, social media, Green Export Marketing). Start with get_company_overview; use search_site and get_page for details. To contact Hurfi Global, use the form at https://hurfi.com/en/contact/ or email yasir@hurfi.com.',
            ]);
        case 'ping':
            return mcp_result($id, []);
        case 'tools/list':
            return mcp_result($id, ['tools' => mcp_tools()]);
        case 'tools/call':
            $name = (string)($params['name'] ?? '');
            $args = is_array($params['arguments'] ?? null) ? $params['arguments'] : [];
            try {
                $text = mcp_call($name, $args, $root);
                if ($text === null) return mcp_error($id, -32602, 'Unknown tool: ' . $name);
                return mcp_result($id, ['content' => [['type' => 'text', 'text' => $text]], 'isError' => false]);
            } catch (InvalidArgumentException $e) {
                return mcp_result($id, ['content' => [['type' => 'text', 'text' => $e->getMessage()]], 'isError' => true]);
            }
        case 'resources/list':
            return mcp_result($id, ['resources' => []]);
        case 'prompts/list':
            return mcp_result($id, ['prompts' => []]);
        default:
            return mcp_error($id, -32601, 'Method not found: ' . $method);
    }
}

function mcp_call(string $name, array $a, string $root): ?string
{
    if ($name === 'get_company_overview') {
        return (string)@file_get_contents($root . '/llms.txt');
    }
    if ($name === 'get_page') {
        $file = mcp_page_file((string)($a['url'] ?? ''), $root);
        if ($file === null) throw new InvalidArgumentException('No such page on hurfi.com. Use search_site to find pages.');
        return (string)file_get_contents($file);
    }
    if ($name === 'search_site') {
        $q = trim(mb_strtolower((string)($a['query'] ?? '')));
        if ($q === '' || mb_strlen($q) > 200) throw new InvalidArgumentException('query is required (up to 200 characters).');
        $lang = ($a['lang'] ?? 'en') === 'zh' ? 'zh' : 'en';
        $limit = max(1, min(20, (int)($a['limit'] ?? 8)));
        $words = array_values(array_filter(preg_split('/\s+/u', $q) ?: []));
        $hits = [];
        $it = new RecursiveIteratorIterator(new RecursiveDirectoryIterator($root, FilesystemIterator::SKIP_DOTS));
        foreach ($it as $f) {
            if ($f->getFilename() !== 'index.md') continue;
            $rel = str_replace('\\', '/', substr($f->getPathname(), strlen($root)));
            if (($lang === 'en') !== (strpos($rel, '/en/') === 0)) continue;
            $text = (string)file_get_contents($f->getPathname());
            $low = mb_strtolower($text);
            $score = 0;
            foreach ($words as $w) $score += substr_count($low, $w);
            if ($score === 0) continue;
            preg_match('/^title: "(.*)"$/m', $text, $t);
            $title = isset($t[1]) ? stripcslashes($t[1]) : $rel;
            if (mb_stripos($title, $q) !== false) $score += 20;
            $pos = mb_strpos($low, $words[0]);
            $snip = $pos === false ? '' : trim(preg_replace('/\s+/u', ' ', mb_substr($text, max(0, $pos - 80), 240)));
            $hits[] = [$score, $title, MCP_SITE . substr($rel, 0, -strlen('index.md')), $snip];
        }
        usort($hits, fn($x, $y) => $y[0] <=> $x[0]);
        $hits = array_slice($hits, 0, $limit);
        if (!$hits) return 'No pages matched "' . $q . '".';
        $out = [];
        foreach ($hits as $h) $out[] = "- [{$h[1]}]({$h[2]})\n  …{$h[3]}…";
        return implode("\n", $out);
    }
    return null;
}

function mcp_page_file(string $url, string $root): ?string
{
    $p = parse_url(trim($url), PHP_URL_PATH);
    if (!is_string($p) || $p === '') $p = '/';
    $p = '/' . trim(rawurldecode($p), '/');
    if (preg_match('#(^|/)\.#', $p)) return null;              // no dot segments or hidden files
    $file = $root . rtrim($p, '/') . '/index.md';
    $real = realpath($file);
    if ($real === false || strpos($real, realpath($root) . DIRECTORY_SEPARATOR) !== 0) return null;
    return $real;
}
