<?php
// Hurfi Global — inquiry form handler for Hostinger (replaces Netlify Forms).
// Copied to public_html/api/inquiry.php by scripts/site/hostinger.mjs; .htaccess sends form POSTs here.
//
// No passwords in this file. Mail settings are read from a file OUTSIDE public_html:
//   /home/<user>/hurfi-private/mail-config.php   (the hosting account's home folder)
// which returns an array, for example:
//   <?php return ['smtp_host' => 'smtp.zoho.com', 'smtp_port' => 465, 'smtp_user' => 'yasir@hurfi.com',
//                 'smtp_pass' => 'ZOHO-APP-PASSWORD', 'from' => 'yasir@hurfi.com', 'to' => 'yasir@hurfi.com'];
// Every inquiry is also saved there as one JSON line per inquiry (inquiries-YYYY-MM.jsonl), so none is lost
// if mail fails. When hurfi-private/db-config.php exists (returns ['name' => ..., 'user' => ..., 'pass' => ...,
// 'host' => 'localhost']), inquiries also go into the MySQL table from scripts/site/hostinger/inquiries.sql.

declare(strict_types=1);

const HURFI_TO_DEFAULT = 'yasir@hurfi.com';
const HURFI_FIELDS = ['name', 'email', 'company', 'service', 'budget', 'language', 'contact_method', 'whatsapp', 'wechat', 'details', 'page', 'form-name'];

// public_html/api → public_html → hurfi.com → domains → home folder
$privateDir = dirname(__DIR__, 4) . '/hurfi-private';
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$isFetch = ($path === '/');
$thanks = (strpos($path, '/en/') === 0) ? '/en/thank-you/' : '/thank-you/';

function hurfi_done(bool $ok, bool $isFetch, string $thanks, int $code = 200): void
{
    header('Cache-Control: no-store');
    if ($isFetch || !$ok) {
        http_response_code($ok ? 200 : $code);
        header('Content-Type: application/json; charset=utf-8');
        echo json_encode(['ok' => $ok]);
    } else {
        header('Location: ' . $thanks, true, 303);
    }
    exit;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    hurfi_done(false, true, $thanks, 405);
}

// Spam traps: answer "ok" so bots learn nothing, but keep nothing.
if (trim((string)($_POST['bot-field'] ?? '')) !== '' || trim((string)($_POST['_honey'] ?? '')) !== '') {
    hurfi_done(true, $isFetch, $thanks);
}

$data = [];
foreach (HURFI_FIELDS as $f) {
    $v = $_POST[$f] ?? '';
    if (is_array($v)) $v = implode(', ', array_map('strval', $v));
    $v = trim(str_replace("\0", '', (string)$v));
    $data[$f] = mb_substr($v, 0, $f === 'details' ? 5000 : 300);
}
if ($data['name'] === '' || $data['details'] === '' || !filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    hurfi_done(false, $isFetch, $thanks, 422);
}

if (!is_dir($privateDir)) @mkdir($privateDir, 0750, true);

// At most 6 inquiries per address per 10 minutes.
$ip = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? $_SERVER['HTTP_X_FORWARDED_FOR'] ?? $_SERVER['REMOTE_ADDR'] ?? '';
$ip = trim(explode(',', (string)$ip)[0]);
$rateFile = $privateDir . '/rate-' . substr(hash('sha256', $ip), 0, 16);
$now = time();
$hits = array_filter(array_map('intval', @file($rateFile, FILE_IGNORE_NEW_LINES) ?: []), fn($t) => $t > $now - 600);
if (count($hits) >= 6) hurfi_done(false, $isFetch, $thanks, 429);
$hits[] = $now;
@file_put_contents($rateFile, implode("\n", $hits), LOCK_EX);

$record = ['time' => gmdate('c'), 'ip_hash' => substr(hash('sha256', $ip), 0, 16), 'ua' => mb_substr((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 200)] + $data;
$saved = @file_put_contents($privateDir . '/inquiries-' . gmdate('Y-m') . '.jsonl', json_encode($record, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n", FILE_APPEND | LOCK_EX) !== false;

// ---------- mail ----------
$cfgFile = $privateDir . '/mail-config.php';
$cfg = is_file($cfgFile) ? (include $cfgFile) : [];
if (!is_array($cfg)) $cfg = [];
$to = $cfg['to'] ?? HURFI_TO_DEFAULT;

$clean = fn(string $s) => preg_replace('/[\r\n]+/', ' ', $s);
$subject = 'Website inquiry: ' . $clean($data['service'] ?: 'General') . ' — ' . $clean($data['name']);
$lines = [];
foreach ($data as $k => $v) if ($v !== '' && $k !== 'form-name') $lines[] = str_pad(ucfirst(str_replace('_', ' ', $k)) . ':', 16) . $v;
$body = implode("\n", $lines) . "\n\nSent from the form on https://hurfi.com" . $data['page'] . "\n";

function hurfi_smtp(array $c, string $to, string $replyTo, string $subject, string $body): bool
{
    $host = (string)($c['smtp_host'] ?? '');
    $user = (string)($c['smtp_user'] ?? '');
    $pass = (string)($c['smtp_pass'] ?? '');
    if ($host === '' || $user === '' || $pass === '') return false;
    $port = (int)($c['smtp_port'] ?? 465);
    $from = (string)($c['from'] ?? $user);
    $fp = @stream_socket_client(($port === 465 ? 'ssl://' : 'tcp://') . $host . ':' . $port, $errno, $errstr, 15);
    if (!$fp) return false;
    stream_set_timeout($fp, 15);
    $read = function () use ($fp): string { $r = ''; while (($l = fgets($fp, 515)) !== false) { $r .= $l; if (isset($l[3]) && $l[3] === ' ') break; } return $r; };
    $cmd = function (string $s, string $want) use ($fp, $read): bool { fwrite($fp, $s . "\r\n"); return strpos($read(), $want) === 0; };
    $ok = strpos($read(), '220') === 0 && $cmd('EHLO hurfi.com', '250');
    if ($ok && $port === 587) {
        $ok = $cmd('STARTTLS', '220') && stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT) && $cmd('EHLO hurfi.com', '250');
    }
    $ok = $ok && $cmd('AUTH LOGIN', '334') && $cmd(base64_encode($user), '334') && $cmd(base64_encode($pass), '235')
        && $cmd('MAIL FROM:<' . $from . '>', '250') && $cmd('RCPT TO:<' . $to . '>', '25') && $cmd('DATA', '354');
    if ($ok) {
        $msg = 'From: Hurfi Global Website <' . $from . ">\r\nTo: <" . $to . ">\r\nReply-To: <" . $replyTo . ">\r\n"
            . 'Subject: =?UTF-8?B?' . base64_encode($subject) . "?=\r\nDate: " . date('r') . "\r\nMessage-ID: <" . bin2hex(random_bytes(12)) . "@hurfi.com>\r\n"
            . "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
            . chunk_split(base64_encode($body));
        $ok = $cmd($msg . "\r\n.", '250');
    }
    @fwrite($fp, "QUIT\r\n");
    fclose($fp);
    return $ok;
}

$sent = hurfi_smtp($cfg, $to, $data['email'], $subject, $body);
if (!$sent) {
    // Fallback: the server's own mail. No @hurfi.com From here — hurfi.com's DMARC policy would reject it.
    $sent = @mail($to, '=?UTF-8?B?' . base64_encode($subject) . '?=', $body,
        "Reply-To: " . $data['email'] . "\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8");
}

// ---------- database (optional) ----------
$stored = false;
$dbFile = $privateDir . '/db-config.php';
$db = is_file($dbFile) ? (include $dbFile) : null;
if (is_array($db) && !empty($db['name']) && !empty($db['user'])) {
    try {
        $pdo = new PDO('mysql:host=' . ($db['host'] ?? 'localhost') . ';dbname=' . $db['name'] . ';charset=utf8mb4',
            (string)$db['user'], (string)($db['pass'] ?? ''), [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, PDO::ATTR_TIMEOUT => 5]);
        $st = $pdo->prepare('INSERT INTO inquiries (created_at, name, email, company, service, budget, language, contact_method, whatsapp, wechat, details, page, form_name, ip_hash, user_agent, mailed)
            VALUES (UTC_TIMESTAMP(), ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
        $st->execute([$data['name'], $data['email'], $data['company'], $data['service'], $data['budget'], $data['language'],
            $data['contact_method'], $data['whatsapp'], $data['wechat'], $data['details'], $data['page'], $data['form-name'],
            $record['ip_hash'], $record['ua'], $sent ? 1 : 0]);
        $stored = true;
    } catch (Throwable $e) {
        error_log('hurfi inquiry: database insert failed: ' . $e->getMessage());
    }
}

hurfi_done($saved || $sent || $stored, $isFetch, $thanks, 500);
