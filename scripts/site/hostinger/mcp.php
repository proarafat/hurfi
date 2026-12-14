<?php
// Hurfi Global — read-only MCP server (Streamable HTTP, stateless JSON responses) at https://hurfi.com/mcp
// Copied to public_html/api/mcp.php by scripts/site/hostinger.mjs; .htaccess routes /mcp here.
// It only reads the published site (the index.md copy of each page, llms.txt and the brand kit in assets/brand/).
// No secrets, no writes.
// v2: brand kit, logo files (as images), branded poster templates, prompts and resources.

declare(strict_types=1);

const MCP_VERSION = '2.0.0';
const MCP_BRAND = '/assets/brand/';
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
        [
            'name' => 'get_brand_kit',
            'title' => 'Hurfi Global brand kit',
            'description' => 'The Hurfi Global brand guidelines as data: every brand color with hex, RGB and where to use it, color pairings, typefaces with font CSS, the logo files (which one for which background), logo rules, clear space, tone of voice, the China Advertising Law word list, contact block, prices and poster sizes. Call this before designing anything for Hurfi Global.',
            'inputSchema' => ['type' => 'object', 'properties' => [
                'section' => ['type' => 'string', 'enum' => ['all', 'colors', 'typography', 'logos', 'voice', 'poster_formats'], 'description' => 'Only one part of the kit. Default all.'],
            ]],
            'annotations' => ['readOnlyHint' => true, 'openWorldHint' => false],
        ],
        [
            'name' => 'get_logo',
            'title' => 'Get a Hurfi Global logo',
            'description' => 'One official Hurfi Global logo file, returned as an image (PNG) or as SVG code (icon only), with its public URL and the rules for using it. light = black wordmark for light backgrounds; dark = white wordmark for dark backgrounds; white-lockup = all-white logo for Hurfi Global Blue and colorful backgrounds; icon = the blue app-icon tile. Place the file as it is: never redraw, recolor or stretch it.',
            'inputSchema' => ['type' => 'object', 'properties' => [
                'variant' => ['type' => 'string', 'enum' => ['light', 'dark', 'white-lockup', 'icon'], 'description' => 'Which logo. Pick by the background it will sit on. Default light.'],
                'format' => ['type' => 'string', 'enum' => ['image', 'svg', 'data_uri', 'url'], 'description' => 'image = the PNG as an image; svg = SVG code (icon only); data_uri = a data: URI to put in <img src> or CSS; url = only the link. Default image.'],
            ]],
            'annotations' => ['readOnlyHint' => true, 'openWorldHint' => false],
        ],
        [
            'name' => 'get_poster_template',
            'title' => 'Branded poster template',
            'description' => 'A complete, ready-to-render HTML poster in the Hurfi Global brand: the official logo embedded, brand colors, brand fonts, correct clear space, sized in pixels for the chosen format. Fill in the text (and optionally a photo URL); the result can be shown as an HTML artifact or saved as PNG/PDF with a headless browser at the exact width and height. Chinese text is checked against the China Advertising Law word list.',
            'inputSchema' => ['type' => 'object', 'properties' => [
                'format' => ['type' => 'string', 'enum' => ['square', 'portrait', 'xiaohongshu', 'story', 'landscape', 'a4'], 'description' => 'square 1080x1080, portrait 1080x1350, xiaohongshu 1242x1660, story 1080x1920, landscape 1200x627, a4 1240x1754. Default square.'],
                'theme' => ['type' => 'string', 'enum' => ['blue', 'dark', 'light', 'mint'], 'description' => 'blue = Hurfi Global Blue background; dark = near-black; light = white; mint = light green (sustainability). Default blue.'],
                'lang' => ['type' => 'string', 'enum' => ['en', 'zh'], 'description' => 'Language of the text. Default en.'],
                'eyebrow' => ['type' => 'string', 'description' => 'Short label above the headline, e.g. "Google SEO" or "绿色出海营销".'],
                'headline' => ['type' => 'string', 'description' => 'The main message, ideally under 60 characters (under 20 Chinese characters).'],
                'highlight' => ['type' => 'string', 'description' => 'Words from the headline to set in the accent color (Instrument Serif italic in English), e.g. "overseas buyers".'],
                'subhead' => ['type' => 'string', 'description' => 'One or two supporting sentences.'],
                'points' => ['type' => 'array', 'items' => ['type' => 'string'], 'maxItems' => 4, 'description' => 'Up to 4 short benefit lines shown with check marks.'],
                'cta' => ['type' => 'string', 'description' => 'Button text. Default "Book a free consultation" / "预约免费咨询".'],
                'contact' => ['type' => 'string', 'description' => 'Footer contact line. Default hurfi.com and email (en) or WeChat and phone (zh).'],
                'image_url' => ['type' => 'string', 'description' => 'Optional https URL of a photo (factory, product, team) shown in a rounded panel.'],
                'embed_logo' => ['type' => 'boolean', 'description' => 'Embed the logo as a data URI so the poster works offline and in sandboxes. Default true.'],
            ]],
            'annotations' => ['readOnlyHint' => true, 'openWorldHint' => false],
        ],
    ];
}

function mcp_prompts(): array
{
    return [
        [
            'name' => 'brand_poster',
            'title' => 'Make a Hurfi Global poster',
            'description' => 'Design an on-brand Hurfi Global poster for a topic, platform and language.',
            'arguments' => [
                ['name' => 'topic', 'description' => 'What the poster is about, e.g. "Green Export Marketing for EU buyers"', 'required' => true],
                ['name' => 'format', 'description' => 'square, portrait, xiaohongshu, story, landscape or a4', 'required' => false],
                ['name' => 'lang', 'description' => 'en or zh', 'required' => false],
            ],
        ],
        [
            'name' => 'social_post',
            'title' => 'Hurfi Global social post',
            'description' => 'A caption plus a matching branded image for LinkedIn, Instagram, Facebook, Xiaohongshu or WeChat.',
            'arguments' => [
                ['name' => 'topic', 'description' => 'What the post is about', 'required' => true],
                ['name' => 'platform', 'description' => 'linkedin, instagram, facebook, xiaohongshu or wechat', 'required' => true],
            ],
        ],
        [
            'name' => 'brand_check',
            'title' => 'Check a design against the brand',
            'description' => 'Review a design, image or text against the Hurfi Global brand guidelines and list what to fix.',
            'arguments' => [
                ['name' => 'what', 'description' => 'The text, HTML or description of the design to check', 'required' => true],
            ],
        ],
    ];
}

function mcp_prompt_get(string $name, array $a): ?array
{
    $topic = trim((string)($a['topic'] ?? ''));
    $common = "First call get_brand_kit and follow it exactly: brand colors by hex, Plus Jakarta Sans and Instrument Serif italic, the official logo file chosen by background (never redraw, recolor or stretch it), clear space, the name \"Hurfi Global\", no guaranteed results. For Chinese text, avoid the China Advertising Law terms in the kit.";
    if ($name === 'brand_poster') {
        $format = (string)($a['format'] ?? 'square');
        $lang = (string)($a['lang'] ?? 'en');
        $text = "Make a Hurfi Global poster about: {$topic}\nFormat: {$format}. Language: {$lang}.\n\n{$common}\n\nThen: 1) If the topic is one of Hurfi Global's services, read the matching page with search_site / get_page so the facts and prices are right. 2) Write the copy: an eyebrow label, a headline under 60 characters with 1-3 highlight words, one subhead sentence, up to 4 short points, a call to action. 3) Call get_poster_template with that copy, the format and the theme that suits it (blue by default, mint for sustainability, dark for premium, light for print). 4) Show the HTML as a rendered page or artifact, and offer a PNG export at the exact pixel size. If you change the layout, keep the embedded logo, colors and fonts from the template.";
    } elseif ($name === 'social_post') {
        $platform = (string)($a['platform'] ?? 'linkedin');
        $text = "Create a Hurfi Global {$platform} post about: {$topic}\n\n{$common}\n\nWrite one ready-to-post caption in the platform's style (Chinese for xiaohongshu and wechat, English otherwise) with relevant hashtags, then make a matching image with get_poster_template in the right format (linkedin: portrait or landscape; instagram/facebook: portrait or square; xiaohongshu: xiaohongshu; wechat: square). Check facts against hurfi.com with search_site.";
    } elseif ($name === 'brand_check') {
        $text = "Check this against the Hurfi Global brand guidelines:\n\n" . (string)($a['what'] ?? '') . "\n\n{$common}\n\nList each problem (wrong hex, wrong logo for the background, stretched or retyped logo, missing clear space, wrong fonts, name written wrong, hype or guaranteed-results claims, Advertising Law terms in Chinese) with the exact fix. Say clearly when something is already right.";
    } else {
        return null;
    }
    return ['description' => 'Hurfi Global ' . str_replace('_', ' ', $name), 'messages' => [['role' => 'user', 'content' => ['type' => 'text', 'text' => $text]]]];
}

function mcp_resources(): array
{
    $r = [['uri' => MCP_SITE . MCP_BRAND . 'brand-kit.json', 'name' => 'brand-kit', 'title' => 'Hurfi Global brand kit', 'description' => 'Colors, fonts, logos, rules and voice as JSON.', 'mimeType' => 'application/json']];
    foreach (mcp_logo_files() as $id => $f) {
        $r[] = ['uri' => MCP_SITE . MCP_BRAND . $f[0], 'name' => 'logo-' . $id, 'title' => 'Hurfi Global logo: ' . $id, 'description' => $f[2], 'mimeType' => $f[1]];
    }
    $r[] = ['uri' => MCP_SITE . '/llms.txt', 'name' => 'llms', 'title' => 'hurfi.com guide for AI tools', 'mimeType' => 'text/plain'];
    return $r;
}

function mcp_resource_read(string $uri, string $root): ?array
{
    $p = parse_url($uri, PHP_URL_PATH);
    $host = parse_url($uri, PHP_URL_HOST);
    if (!is_string($p) || $host !== 'hurfi.com') return null;
    $allowed = ['/llms.txt' => 'text/plain', MCP_BRAND . 'brand-kit.json' => 'application/json'];
    foreach (mcp_logo_files() as $f) $allowed[MCP_BRAND . $f[0]] = $f[1];
    if (!isset($allowed[$p]) || !is_file($root . $p)) return null;
    $mime = $allowed[$p];
    $data = (string)file_get_contents($root . $p);
    $c = ['uri' => $uri, 'mimeType' => $mime];
    if (str_starts_with($mime, 'image/png')) $c['blob'] = base64_encode($data); else $c['text'] = $data;
    return ['contents' => [$c]];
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
                'capabilities' => ['tools' => ['listChanged' => false], 'prompts' => ['listChanged' => false], 'resources' => ['listChanged' => false]],
                'serverInfo' => ['name' => 'hurfi-global', 'title' => 'Hurfi Global', 'version' => MCP_VERSION, 'websiteUrl' => MCP_SITE],
                'instructions' => 'Read-only access to hurfi.com, the site of Hurfi Global (export marketing for Chinese manufacturers: websites, SEO, Google Ads, social media, Green Export Marketing), and to the Hurfi Global brand kit. Start with get_company_overview; use search_site and get_page for details. For anything visual (posters, social images, slides, web pages) call get_brand_kit first, use the official logo files from get_logo as they are (never redraw or recolor them), and start posters from get_poster_template. To contact Hurfi Global, use the form at https://hurfi.com/en/contact/ or email yasir@hurfi.com.',
            ]);
        case 'ping':
            return mcp_result($id, []);
        case 'tools/list':
            return mcp_result($id, ['tools' => mcp_tools()]);
        case 'tools/call':
            $name = (string)($params['name'] ?? '');
            $args = is_array($params['arguments'] ?? null) ? $params['arguments'] : [];
            try {
                $out = mcp_call($name, $args, $root);
                if ($out === null) return mcp_error($id, -32602, 'Unknown tool: ' . $name);
                $content = is_array($out) ? $out : [['type' => 'text', 'text' => $out]];
                return mcp_result($id, ['content' => $content, 'isError' => false]);
            } catch (InvalidArgumentException $e) {
                return mcp_result($id, ['content' => [['type' => 'text', 'text' => $e->getMessage()]], 'isError' => true]);
            }
        case 'resources/list':
            return mcp_result($id, ['resources' => mcp_resources()]);
        case 'resources/templates/list':
            return mcp_result($id, ['resourceTemplates' => []]);
        case 'resources/read':
            $r = mcp_resource_read((string)($params['uri'] ?? ''), $root);
            return $r === null ? mcp_error($id, -32002, 'Resource not found') : mcp_result($id, $r);
        case 'prompts/list':
            return mcp_result($id, ['prompts' => mcp_prompts()]);
        case 'prompts/get':
            $p = mcp_prompt_get((string)($params['name'] ?? ''), is_array($params['arguments'] ?? null) ? $params['arguments'] : []);
            return $p === null ? mcp_error($id, -32602, 'Unknown prompt') : mcp_result($id, $p);
        default:
            return mcp_error($id, -32601, 'Method not found: ' . $method);
    }
}

/** @return string|array|null text, or a list of MCP content items */
function mcp_call(string $name, array $a, string $root): string|array|null
{
    if ($name === 'get_brand_kit') {
        $kit = mcp_brand_kit($root);
        $section = (string)($a['section'] ?? 'all');
        $map = ['colors' => ['colors'], 'typography' => ['typography'], 'logos' => ['logos', 'logo_rules', 'logo_zip'], 'voice' => ['name_rules', 'voice', 'china_ad_law', 'contact_block'], 'poster_formats' => ['poster_formats', 'layout']];
        if (isset($map[$section])) $kit = array_intersect_key($kit, array_flip(array_merge(['name', 'source'], $map[$section])));
        return json_encode($kit, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    }
    if ($name === 'get_logo') {
        return mcp_logo((string)($a['variant'] ?? 'light'), (string)($a['format'] ?? 'image'), $root);
    }
    if ($name === 'get_poster_template') {
        return mcp_poster($a, $root);
    }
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

// ---------------------------------------------------------------------------------------------- brand

function mcp_brand_kit(string $root): array
{
    $kit = json_decode((string)@file_get_contents($root . MCP_BRAND . 'brand-kit.json'), true);
    if (!is_array($kit)) throw new InvalidArgumentException('The brand kit is not available right now. See https://hurfi.com/en/brand-guidelines/');
    return $kit;
}

/** id => [file, mime type, description] */
function mcp_logo_files(): array
{
    return [
        'light' => ['hurfi-logo-light.png', 'image/png', 'Blue icon tile and black wordmark, for white and light backgrounds. 2215x690.'],
        'dark' => ['hurfi-logo-dark.png', 'image/png', 'Blue icon tile and white wordmark, for black and very dark backgrounds. 2215x690.'],
        'white-lockup' => ['hurfi-logo-white-1200.png', 'image/png', 'All-white logo for Hurfi Global Blue and colorful backgrounds. 1200x370 (full size: hurfi-logo-white.png, 8217x2534).'],
        'icon' => ['hurfi-icon.svg', 'image/svg+xml', 'The app icon: blue rounded tile with the white mark. Vector, 447x447.'],
    ];
}

function mcp_logo(string $variant, string $format, string $root): array
{
    $files = mcp_logo_files();
    if (!isset($files[$variant])) throw new InvalidArgumentException('variant must be light, dark, white-lockup or icon.');
    [$file, $mime, $desc] = $files[$variant];
    if ($format === 'svg' && $variant !== 'icon') throw new InvalidArgumentException('Only the icon exists as SVG. The wordmark logos are PNG files: use format image, data_uri or url.');
    $url = MCP_SITE . MCP_BRAND . $file;
    $data = (string)@file_get_contents($root . MCP_BRAND . $file);
    if ($data === '') throw new InvalidArgumentException('Logo file missing. Download it from ' . $url);
    $about = "Hurfi Global logo — {$variant}: {$desc}\nURL: {$url}\nAll logos (zip): " . MCP_SITE . MCP_BRAND . "hurfi-logos.zip\n"
        . "Rules: place the file as it is — do not redraw, retype, recolor, stretch, rotate, outline or add shadows. Keep clear space of at least the height of the H in the wordmark on every side. Black wordmark (light) on light backgrounds only; white wordmark (dark, white-lockup) on dark or colorful backgrounds only.";
    $content = [['type' => 'text', 'text' => $about]];
    if ($format === 'url') return $content;
    if ($format === 'svg') { $content[] = ['type' => 'text', 'text' => $data]; return $content; }
    if ($format === 'data_uri') { $content[] = ['type' => 'text', 'text' => 'data:' . $mime . ';base64,' . base64_encode($data)]; return $content; }
    if ($mime === 'image/svg+xml') {
        // Images in MCP results are raster; send the icon as its PNG and the SVG code beside it.
        $content[] = ['type' => 'image', 'data' => base64_encode((string)@file_get_contents($root . MCP_BRAND . 'hurfi-icon.png')), 'mimeType' => 'image/png'];
        $content[] = ['type' => 'text', 'text' => $data];
        return $content;
    }
    $content[] = ['type' => 'image', 'data' => base64_encode($data), 'mimeType' => $mime];
    return $content;
}

/** Chinese sentences that use a China Advertising Law absolute term. */
function mcp_adlaw(string $text): array
{
    preg_match_all('/[^。！？\n.!?]*(最|第一|唯一|顶级|首选|国家级|100%)[^。！？\n.!?]*/u', $text, $m);
    return array_values(array_unique(array_map('trim', $m[0])));
}

function mcp_poster(array $a, string $root): array
{
    $formats = ['square' => [1080, 1080], 'portrait' => [1080, 1350], 'xiaohongshu' => [1242, 1660], 'story' => [1080, 1920], 'landscape' => [1200, 627], 'a4' => [1240, 1754]];
    $themes = [
        //          bg         text       accent     muted                     chip bg                    chip text  cta bg     cta text   deco                      logo
        'blue'  => ['#0076F7', '#FFFFFF', '#CFF7C3', 'rgba(255,255,255,.82)', 'rgba(255,255,255,.16)', '#FFFFFF', '#FFFFFF', '#0076F7', 'rgba(255,255,255,.12)', 'white-lockup'],
        'dark'  => ['#07090D', '#FFFFFF', '#00B872', 'rgba(255,255,255,.72)', 'rgba(0,118,247,.22)',   '#B1D7FE', '#0076F7', '#FFFFFF', 'rgba(0,118,247,.30)',   'dark'],
        'light' => ['#FFFFFF', '#111827', '#0076F7', '#4B5563',               '#F3F7FF',               '#0076F7', '#0076F7', '#FFFFFF', 'rgba(177,215,254,.55)', 'light'],
        'mint'  => ['#CFF7C3', '#07090D', '#0076F7', 'rgba(7,9,13,.72)',      '#00B872',               '#07090D', '#07090D', '#FFFFFF', 'rgba(0,184,114,.28)',   'light'],
    ];
    $fmt = (string)($a['format'] ?? 'square');
    $th = (string)($a['theme'] ?? 'blue');
    if (!isset($formats[$fmt])) throw new InvalidArgumentException('format must be one of: ' . implode(', ', array_keys($formats)));
    if (!isset($themes[$th])) throw new InvalidArgumentException('theme must be blue, dark, light or mint.');
    [$W, $H] = $formats[$fmt];
    [$bg, $fg, $accent, $muted, $chipBg, $chipFg, $ctaBg, $ctaFg, $deco, $logoId] = $themes[$th];
    $zh = ($a['lang'] ?? 'en') === 'zh';
    $e = fn($s) => htmlspecialchars(trim((string)$s), ENT_QUOTES | ENT_HTML5, 'UTF-8');

    $placeholder = !isset($a['headline']) || trim((string)$a['headline']) === '';
    $headline = $placeholder ? ($zh ? '让海外买家找到你的工厂' : 'Help overseas buyers find your factory') : (string)$a['headline'];
    $highlight = (string)($a['highlight'] ?? ($placeholder ? ($zh ? '海外买家' : 'overseas buyers') : ''));
    $eyebrow = (string)($a['eyebrow'] ?? ($placeholder ? ($zh ? '外贸独立站 · 谷歌SEO' : 'Export marketing for Chinese manufacturers') : ''));
    $subhead = (string)($a['subhead'] ?? ($placeholder ? ($zh ? '英文B2B网站、谷歌SEO与领英运营，帮助工厂获得更多有效询盘。' : 'English B2B websites, Google SEO and LinkedIn that turn searches into RFQs.') : ''));
    $points = is_array($a['points'] ?? null) ? array_slice(array_values(array_filter(array_map('strval', $a['points']), fn($p) => trim($p) !== '')), 0, 4) : [];
    $cta = (string)($a['cta'] ?? ($zh ? '预约免费咨询' : 'Book a free consultation'));
    $contact = (string)($a['contact'] ?? ($zh ? 'hurfi.com · 微信 Yasir Arafat · +86 17792239260' : 'hurfi.com · yasir@hurfi.com'));
    $img = trim((string)($a['image_url'] ?? ''));
    if ($img !== '' && !preg_match('#^https://[^\s"\'<>()]+$#i', $img)) throw new InvalidArgumentException('image_url must be an https URL.');

    // headline with the highlight words wrapped (on the escaped text, first match only)
    $h1 = $e($headline);
    $hl = $e($highlight);
    if ($hl !== '' && ($pos = mb_strpos($h1, $hl)) !== false) {
        $h1 = mb_substr($h1, 0, $pos) . '<em>' . $hl . '</em>' . mb_substr($h1, $pos + mb_strlen($hl));
    }

    // sizes: u = 1% of the shorter side
    $u = min($W, $H) / 100;
    $len = mb_strlen($headline) * ($zh ? 2.1 : 1);
    $hs = $len <= 28 ? 10.2 : ($len <= 48 ? 8.6 : ($len <= 72 ? 7.2 : 5.9));
    if ($fmt === 'landscape') $hs *= 1.15;
    $px = fn($k) => round($k * $u, 1) . 'px';
    $pad = $fmt === 'landscape' ? 7 : 8;

    $files = mcp_logo_files();
    $logoFile = $files[$logoId][0];
    $embed = !array_key_exists('embed_logo', $a) || $a['embed_logo'] !== false;
    $logoSrc = $embed ? 'data:image/png;base64,' . base64_encode((string)@file_get_contents($root . MCP_BRAND . $logoFile)) : MCP_SITE . MCP_BRAND . $logoFile;
    $logoH = $fmt === 'landscape' ? 9 : 7;

    $sans = '"Plus Jakarta Sans","Plus Jakarta Sans Fallback",' . ($zh ? '"PingFang SC","Microsoft YaHei","Noto Sans SC",' : '') . 'Arial,sans-serif';
    $emCss = $zh ? 'font-style:normal;font-weight:800;color:' . $accent : 'font-family:"Instrument Serif",Georgia,serif;font-style:italic;font-weight:400;letter-spacing:-.01em;color:' . $accent;
    $checkBg = $th === 'mint' ? '#00B872' : $accent;
    $checkFg = $th === 'mint' ? '#07090D' : $bg;

    $li = '';
    foreach ($points as $p) $li .= '<li><span class="ck" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="' . $checkFg . '" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><span>' . $e($p) . '</span></li>';

    $html = '<!DOCTYPE html>
<html lang="' . ($zh ? 'zh-CN' : 'en') . '">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=' . $W . '">
<title>' . $e(strip_tags($headline)) . ' | Hurfi Global</title>
<!-- Hurfi Global poster template · ' . $fmt . ' ' . $W . 'x' . $H . ' · theme ' . $th . ' · generated by https://hurfi.com/mcp -->
<!-- Brand rules: keep the logo image as it is (no redraw, recolor, stretch); keep its clear space; brand hex colors only. -->
<link rel="stylesheet" href="https://hurfi.com/assets/css/fonts.css">
<style>
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:' . $W . 'px;height:' . $H . 'px}
body{position:relative;overflow:hidden;background:' . $bg . ';color:' . $fg . ';font-family:' . $sans . ';-webkit-font-smoothing:antialiased;text-rendering:optimizeLegibility}
.deco{position:absolute;border-radius:50%;pointer-events:none}
.d1{width:' . $px(78) . ';height:' . $px(78) . ';right:' . $px(-26) . ';top:' . $px(-30) . ';border:' . $px(1.6) . ' solid ' . $deco . '}
.d2{width:' . $px(46) . ';height:' . $px(46) . ';right:' . $px(-10) . ';top:' . $px(-14) . ';background:' . $deco . '}
.poster{position:absolute;inset:0;padding:' . $px($pad) . ';display:flex;flex-direction:column;gap:' . $px(4) . '}
header{display:flex;align-items:center;justify-content:space-between;padding-bottom:' . $px(1) . '}
.logo{height:' . $px($logoH) . ';width:auto;display:block}
main{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;padding-top:' . $px(2) . ';font-size:' . $px(1) . '}
.fit{display:flex;flex-direction:column;gap:3.4em;min-height:0}
.fit.grow{flex:1}
.eyebrow{align-self:flex-start;background:' . $chipBg . ';color:' . $chipFg . ';font-weight:600;font-size:2.6em;letter-spacing:' . ($zh ? '.06em' : '.01em') . ';padding:.42em .92em;border-radius:999px}
h1{font-weight:800;font-size:' . $hs . 'em;line-height:' . ($zh ? '1.18' : '1.04') . ';letter-spacing:' . ($zh ? '0' : '-.035em') . ';max-width:' . ($fmt === 'landscape' ? '92%' : '100%') . ';text-wrap:balance}
h1 em{' . $emCss . '}
.sub{font-size:3.3em;line-height:1.45;color:' . $muted . ';max-width:' . ($fmt === 'landscape' ? '80%' : '92%') . '}
.photo{flex:1;min-height:18em;border-radius:3em;background:' . $chipBg . ' center/cover no-repeat url("' . $e($img) . '")}
ul{list-style:none;display:grid;gap:1.8em}
li{display:flex;align-items:flex-start;gap:.6em;font-size:3em;font-weight:500;line-height:1.35}
.ck{flex:none;width:1.34em;height:1.34em;border-radius:50%;background:' . $checkBg . ';display:grid;place-items:center;margin-top:0}
.ck svg{width:62%;height:62%}
footer{display:flex;align-items:center;justify-content:space-between;gap:' . $px(3) . '}
.cta{background:' . $ctaBg . ';color:' . $ctaFg . ';font-weight:700;font-size:' . $px(2.9) . ';padding:' . $px(1.9) . ' ' . $px(3.6) . ';border-radius:999px;white-space:nowrap}
.contact{font-size:' . $px(2.35) . ';color:' . $muted . ';text-align:right;line-height:1.4}
</style>
</head>
<body>
<div class="deco d1"></div><div class="deco d2"></div>
<div class="poster">
<header><img class="logo" src="' . $logoSrc . '" alt="Hurfi Global"></header>
<main><div class="fit' . ($img !== '' ? ' grow' : '') . '">
' . ($eyebrow !== '' ? '<div class="eyebrow">' . $e($eyebrow) . '</div>' . "\n" : '') . '<h1>' . $h1 . '</h1>
' . ($subhead !== '' ? '<p class="sub">' . $e($subhead) . '</p>' . "\n" : '') . ($img !== '' ? '<div class="photo" role="img" aria-label="Photo"></div>' . "\n" : '') . ($li !== '' ? '<ul>' . $li . '</ul>' . "\n" : '') . '</div></main>
<footer>' . ($cta !== '' ? '<div class="cta">' . $e($cta) . '</div>' : '<span></span>') . '<div class="contact">' . $e($contact) . '</div></footer>
</div>
<script>
// Shrink the text block until it fits the poster (long copy, many points).
(function(){var m=document.querySelector("main"),f=document.querySelector(".fit"),k=1,u=' . round($u, 3) . ';function fit(){var g=f.classList.contains("grow");f.classList.remove("grow");k=1;m.style.fontSize=u+"px";while(k>.55&&(f.scrollHeight>m.clientHeight-' . round(2 * $u) . '||f.scrollWidth>m.clientWidth)){k*=.96;m.style.fontSize=(u*k)+"px";}if(g)f.classList.add("grow");}fit();if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fit);})();
</script>
</body>
</html>
';

    $notes = "Hurfi Global poster · {$fmt} {$W}x{$H} px · theme {$th} · logo {$logoId}" . ($embed ? ' (embedded)' : '') . "\n"
        . ($placeholder ? "No headline was given, so this uses sample copy: replace it.\n" : '')
        . "Show it as an HTML page or artifact, or save a PNG at the exact size, e.g.:\n"
        . "  chrome --headless=new --hide-scrollbars --window-size={$W},{$H} --screenshot=poster.png poster.html\n"
        . "  (Playwright: page.setViewportSize({width: {$W}, height: {$H}}); page.screenshot({path: 'poster.png'}))\n"
        . "When editing the HTML, keep the logo <img> as it is, its size and clear space, the brand hex colors and the fonts.";
    $flags = $zh ? mcp_adlaw(implode("\n", [$headline, $eyebrow, $subhead, $cta, implode("\n", $points)])) : [];
    if ($flags) $notes .= "\n\nChina Advertising Law: these lines use an absolute term (最/第一/唯一/顶级/首选/国家级/100%) and must be reworded before publishing in China:\n- " . implode("\n- ", $flags);

    return [['type' => 'text', 'text' => $notes], ['type' => 'text', 'text' => $html]];
}
