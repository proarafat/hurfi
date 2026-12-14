<?php
// Hurfi Global — inquiry form handler for Hostinger (replaces Netlify Forms).
// Copied to public_html/api/inquiry.php by scripts/site/hostinger.mjs; .htaccess sends form POSTs here.
//
// No passwords in this file. Mail settings are read from a file OUTSIDE public_html:
//   /home/<user>/hurfi-private/mail-config.php   (the hosting account's home folder)
// which returns an array, for example:
//   <?php return ['smtp_host' => 'smtp.hostinger.com', 'smtp_port' => 465, 'smtp_user' => 'no-reply@hurfi.com',
//                 'smtp_pass' => 'MAILBOX-PASSWORD', 'from' => 'no-reply@hurfi.com', 'from_name' => 'Hurfi Global',
//                 'to' => 'yasir@hurfi.com', 'reply_to' => 'yasir@hurfi.com'];
// Two mails per inquiry: the inquiry to 'to' (Reply-To: the visitor) and a fixed-text confirmation to the
// visitor (Reply-To: 'reply_to'). hurfi.com's DMARC is strict, so the SMTP account must be a hurfi.com mailbox
// whose provider signs with DKIM for hurfi.com (Hostinger: hostingermail-a/b/c._domainkey CNAMEs).
// Every inquiry is also saved there as one JSON line per inquiry (inquiries-YYYY-MM.jsonl), so none is lost
// if mail fails. When hurfi-private/db-config.php exists (returns ['name' => ..., 'user' => ..., 'pass' => ...,
// 'host' => 'localhost']), inquiries also go into the MySQL table from scripts/site/hostinger/inquiries.sql.

declare(strict_types=1);

const HURFI_TO_DEFAULT = 'yasir@hurfi.com';
// Reference shown on the thank-you page and in both mails, e.g. HG-7K2Q9M (no 0/O/1/I).
$HURFI_REF = 'HG-' . implode('', array_map(fn($i) => '23456789ABCDEFGHJKLMNPQRSTUVWXYZ'[random_int(0, 31)], range(1, 6)));
const HURFI_FIELDS = ['name', 'email', 'company', 'service', 'budget', 'language', 'contact_method', 'whatsapp', 'wechat', 'details', 'page', 'form-name'];

// public_html/api → public_html → hurfi.com → domains → home folder
$privateDir = dirname(__DIR__, 4) . '/hurfi-private';
$path = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$isFetch = ($path === '/');
$thanks = (strpos($path, '/en/') === 0) ? '/en/thank-you/' : '/thank-you/';

function hurfi_answer(bool $ok, bool $isFetch, string $thanks, int $code = 200): void
{
    header('Cache-Control: no-store');
    if ($isFetch || !$ok) {
        $out = json_encode($ok ? ['ok' => true, 'ref' => $GLOBALS['HURFI_REF']] : ['ok' => false]);
        http_response_code($ok ? 200 : $code);
        header('Content-Type: application/json; charset=utf-8');
    } else {
        $out = '';
        header('Location: ' . $thanks, true, 303);
    }
    header('Content-Length: ' . strlen($out));
    echo $out;
}

function hurfi_done(bool $ok, bool $isFetch, string $thanks, int $code = 200): void
{
    hurfi_answer($ok, $isFetch, $thanks, $code);
    exit;
}

/**
 * Send the answer now and keep running: the visitor gets "ok" (or the redirect) at once, and the slow work
 * after this call (SMTP for two mails, the database) happens with nobody waiting for it.
 */
function hurfi_answer_early(bool $isFetch, string $thanks): void
{
    ignore_user_abort(true);
    @set_time_limit(120);
    header('Connection: close');
    hurfi_answer(true, $isFetch, $thanks);
    if (function_exists('litespeed_finish_request')) {
        litespeed_finish_request();
    } elseif (function_exists('fastcgi_finish_request')) {
        fastcgi_finish_request();
    } else {
        while (ob_get_level() > 0) @ob_end_flush();
        flush();
    }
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

$record = ['ref' => $HURFI_REF, 'time' => gmdate('c'), 'ip_hash' => substr(hash('sha256', $ip), 0, 16), 'ua' => mb_substr((string)($_SERVER['HTTP_USER_AGENT'] ?? ''), 0, 200)] + $data;
$saved = @file_put_contents($privateDir . '/inquiries-' . gmdate('Y-m') . '.jsonl', json_encode($record, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n", FILE_APPEND | LOCK_EX) !== false;

// The inquiry is safe on disk: confirm it to the visitor now and send the mails afterwards. If it could not be
// saved, the visitor waits for mail or the database as before, so a confirmed inquiry is never lost.
$early = $saved;
if ($early) hurfi_answer_early($isFetch, $thanks);

// ---------- mail ----------
$cfgFile = $privateDir . '/mail-config.php';
$cfg = is_file($cfgFile) ? (include $cfgFile) : [];
if (!is_array($cfg)) $cfg = [];
$to = $cfg['to'] ?? HURFI_TO_DEFAULT;

$clean = fn(string $s) => preg_replace('/[\r\n]+/', ' ', $s);
$subject = 'Website inquiry ' . $HURFI_REF . ': ' . $clean($data['service'] ?: 'General') . ' — ' . $clean($data['name']);
$lines = [];
foreach ($data as $k => $v) if ($v !== '' && $k !== 'form-name') $lines[] = str_pad(ucfirst(str_replace('_', ' ', $k)) . ':', 16) . $v;
$body = str_pad('Reference:', 16) . $HURFI_REF . "\n" . implode("\n", $lines) . "\n\nSent from the form on https://hurfi.com" . $data['page'] . "\n";

// Sends each message over one authenticated SMTP connection. Returns one true/false per message.
// A message: ['to' => ..., 'reply_to' => ..., 'from_name' => ..., 'subject' => ..., 'body' => ..., 'headers' => [...]]
function hurfi_smtp(array $c, array $messages): array
{
    $results = array_fill(0, count($messages), false);
    $host = (string)($c['smtp_host'] ?? '');
    $user = (string)($c['smtp_user'] ?? '');
    $pass = (string)($c['smtp_pass'] ?? '');
    if ($host === '' || $user === '' || $pass === '') return $results;
    $port = (int)($c['smtp_port'] ?? 465);
    $from = (string)($c['from'] ?? $user);
    $fp = @stream_socket_client(($port === 465 ? 'ssl://' : 'tcp://') . $host . ':' . $port, $errno, $errstr, 15);
    if (!$fp) return $results;
    stream_set_timeout($fp, 15);
    $read = function () use ($fp): string { $r = ''; while (($l = fgets($fp, 515)) !== false) { $r .= $l; if (isset($l[3]) && $l[3] === ' ') break; } return $r; };
    $cmd = function (string $s, string $want) use ($fp, $read): bool { fwrite($fp, $s . "\r\n"); return strpos($read(), $want) === 0; };
    $hdr = fn(string $s) => '=?UTF-8?B?' . base64_encode($s) . '?=';
    $ok = strpos($read(), '220') === 0 && $cmd('EHLO hurfi.com', '250');
    if ($ok && $port === 587) {
        $ok = $cmd('STARTTLS', '220') && stream_socket_enable_crypto($fp, true, STREAM_CRYPTO_METHOD_TLS_CLIENT) && $cmd('EHLO hurfi.com', '250');
    }
    $ok = $ok && $cmd('AUTH LOGIN', '334') && $cmd(base64_encode($user), '334') && $cmd(base64_encode($pass), '235');
    foreach ($messages as $i => $m) {
        if (!$ok) break;
        $sent = $cmd('MAIL FROM:<' . $from . '>', '250') && $cmd('RCPT TO:<' . $m['to'] . '>', '25') && $cmd('DATA', '354');
        if ($sent) {
            $msg = 'From: ' . $hdr((string)($m['from_name'] ?? 'Hurfi Global')) . ' <' . $from . ">\r\nTo: <" . $m['to'] . ">\r\n"
                . (($m['reply_to'] ?? '') !== '' ? 'Reply-To: <' . $m['reply_to'] . ">\r\n" : '')
                . 'Subject: ' . $hdr((string)$m['subject']) . "\r\nDate: " . date('r') . "\r\nMessage-ID: <" . bin2hex(random_bytes(12)) . "@hurfi.com>\r\n";
            foreach (($m['headers'] ?? []) as $h) $msg .= $h . "\r\n";
            $msg .= "MIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n"
                . chunk_split(base64_encode((string)$m['body']));
            $sent = $cmd($msg . "\r\n.", '250');
        } else {
            $cmd('RSET', '250');
        }
        $results[$i] = $sent;
    }
    @fwrite($fp, "QUIT\r\n");
    fclose($fp);
    return $results;
}

// Confirmation to the person who filled in the form. Fixed wording (same as the thank-you page) and nothing
// they typed except a short first name, so the form cannot be used to send someone else arbitrary text.
$isEn = strpos($data['page'], '/en/') === 0;
$firstName = preg_replace('/[^\p{L}\p{M}\s\'.-]/u', '', mb_substr(trim(explode(' ', $clean($data['name']))[0]), 0, 40));
$ackSubject = $isEn ? 'We have your inquiry (' . $HURFI_REF . ') — Hurfi Global' : '我们已收到您的需求（' . $HURFI_REF . '）— Hurfi Global';
$ackBody = $isEn
    ? ($firstName !== '' ? "Hi {$firstName},\n\n" : "Hello,\n\n")
      . "Thank you for contacting Hurfi Global. Your inquiry has reached us.\nReference: {$HURFI_REF}\n\n"
      . "We read the note first. The reply comes from Yasir, or from Shahruk when the work is on the China side, "
      . "by WeChat, email or WhatsApp, using the method you chose.\n\n"
      . "Nothing starts until the brief is clear. Scope, timing, and the way we talk are agreed before the work begins.\n\n"
      . "To add anything, reply to this email or write to yasir@hurfi.com.\n\n"
      . "Hurfi Global\nhttps://hurfi.com/en/\n\n"
      . "You received this email because this address was entered in the contact form on hurfi.com. "
      . "If that was not you, you can ignore it.\n"
    : ($firstName !== '' ? "{$firstName}，您好：\n\n" : "您好：\n\n")
      . "感谢您联系 Hurfi Global，我们已收到您的需求。\n编号：{$HURFI_REF}\n\n"
      . "我们会先认真读完您的需求。回复来自 Yasir；涉及中国区的工作，由 Shahruk 跟进。"
      . "我们会按您选择的方式，通过微信、邮件或 WhatsApp 联系您。\n\n"
      . "需求明确之前，不会开始任何工作。工作范围、时间安排和沟通方式，都会在开工前确认。\n\n"
      . "如需补充信息，可直接回复本邮件，或发送邮件至 yasir@hurfi.com。\n\n"
      . "Hurfi Global\nhttps://hurfi.com/\n\n"
      . "您收到这封邮件，是因为有人在 hurfi.com 的联系表单中填写了此邮箱地址。如果不是您本人操作，请忽略本邮件。\n";

$results = hurfi_smtp($cfg, [
    ['to' => $to, 'reply_to' => $data['email'], 'from_name' => 'Hurfi Global Website', 'subject' => $subject, 'body' => $body],
    ['to' => $data['email'], 'reply_to' => (string)($cfg['reply_to'] ?? $to), 'from_name' => (string)($cfg['from_name'] ?? 'Hurfi Global'),
        'subject' => $ackSubject, 'body' => $ackBody,
        'headers' => ['Auto-Submitted: auto-replied', 'X-Auto-Response-Suppress: All']],
]);
$sent = $results[0];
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

if (!$sent) error_log('hurfi inquiry: mail not sent for an inquiry saved in ' . 'inquiries-' . gmdate('Y-m') . '.jsonl');
if (!$early) hurfi_done($sent || $stored, $isFetch, $thanks, 500);
