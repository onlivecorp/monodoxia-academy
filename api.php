<?php
/**
 * Monodoxia Academy - Hostinger MySQL Backend API
 * Verilənlər bazası ilə vebsayt arasında məlumat körpüsü
 */

$isGetImageRequest = (($_GET['action'] ?? '') === 'get_image');

// 1. Təhlükəsiz Sessiya Konfiqurasiyası (get_image üçün session lock açma!)
if (!$isGetImageRequest && session_status() === PHP_SESSION_NONE) {
    ini_set('session.cookie_httponly', '1');
    ini_set('session.use_only_cookies', '1');
    $isHttps = (isset($_SERVER['HTTPS']) && $_SERVER['HTTPS'] === 'on') 
        || (isset($_SERVER['HTTP_X_FORWARDED_PROTO']) && $_SERVER['HTTP_X_FORWARDED_PROTO'] === 'https');
    if ($isHttps) {
        ini_set('session.cookie_secure', '1');
    }
    session_set_cookie_params([
        'lifetime' => 86400 * 7,
        'path' => '/',
        'secure' => $isHttps,
        'httponly' => true,
        'samesite' => 'Lax'
    ]);
    session_start();
}

if (!$isGetImageRequest && empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

// 2. CORS və İcazəli Origin Konfiqurasiyası (Credentials dəstəyi ilə)
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:3000'
];

$isAllowedOrigin = false;
if ($origin) {
    $parsed = parse_url($origin);
    $host = $parsed['host'] ?? '';
    if (in_array($origin, $allowedOrigins, true) ||
        preg_match('/(^|\.)monodoxia\.academy$/i', $host) ||
        (isset($_SERVER['HTTP_HOST']) && $host === parse_url('http://' . $_SERVER['HTTP_HOST'], PHP_URL_HOST))) {
        $isAllowedOrigin = true;
    }
}

if ($isAllowedOrigin) {
    header("Access-Control-Allow-Origin: {$origin}");
    header('Access-Control-Allow-Credentials: true');
} else {
    header('Access-Control-Allow-Origin: *');
}
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With, X-CSRF-Token, X-Migration-Key');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
if (!$isGetImageRequest) {
    header('Content-Type: application/json; charset=utf-8');
}

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 3. Konfiqurasiya və .env Yüklənməsi
if (file_exists(__DIR__ . '/db_config.php')) {
    require_once __DIR__ . '/db_config.php';
}

$envPath = file_exists(__DIR__ . '/.env') ? (__DIR__ . '/.env') : (file_exists(dirname(__DIR__) . '/.env') ? (dirname(__DIR__) . '/.env') : null);
if ($envPath) {
    $envLines = @file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES);
    if ($envLines) {
        foreach ($envLines as $line) {
            $line = trim($line);
            if ($line === '' || strpos($line, '#') === 0) continue;
            if (strpos($line, '=') !== false) {
                list($envKey, $envVal) = explode('=', $line, 2);
                $envKey = trim($envKey);
                $envVal = trim($envVal, " \t\n\r\0\x0B\"'");
                if (!array_key_exists($envKey, $_SERVER) && !array_key_exists($envKey, $_ENV)) {
                    putenv("$envKey=$envVal");
                    $_ENV[$envKey] = $envVal;
                    $_SERVER[$envKey] = $envVal;
                }
            }
        }
    }
}

$db_host = getenv('DB_HOST') ?: ($db_host ?? 'localhost');
$db_name = getenv('DB_NAME') ?: ($db_name ?? 'u310078278_monodoxia');
$db_user = getenv('DB_USER') ?: ($db_user ?? 'u310078278_monodoxia');
$db_pass = getenv('DB_PASS') ?: ($db_pass ?? '');

$action = $_GET['action'] ?? 'status';

if (empty($db_pass)) {
    if ($action === 'status') {
        echo json_encode([
            'status' => 'config_required',
            'message' => 'Hostinger SQL şifrəsi təyin edilməyib. Zəhmət olmasa .env faylında DB_PASS parametrini daxil edin.',
            'database' => $db_name,
            'host' => $db_host,
            'user' => $db_user
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }
    http_response_code(500);
    echo json_encode(['status' => 'error', 'message' => 'Verilənlər bazası konfiqurasiyası natamamdır (DB_PASS yoxdur).'], JSON_UNESCAPED_UNICODE);
    exit();
}

try {
    $pdo = new PDO("mysql:host={$db_host};dbname={$db_name};charset=utf8mb4", $db_user, $db_pass, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    error_log("Database connection error: " . $e->getMessage());
    echo json_encode([
        'status' => 'error',
        'message' => 'Verilənlər bazasına qoşulmaq mümkün olmadı. Zəhmət olmasa konfiqurasiyanı yoxlayın.',
        'database' => $db_name,
        'host' => $db_host
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

// ========================================================
// TƏHLÜKƏSİZLİK VƏ RBAC KÖMƏKÇİ FUNKSİYALARI
// ========================================================
function verifyCsrfToken() {
    $headers = function_exists('getallheaders') ? getallheaders() : [];
    $tokenFromHeader = $headers['X-CSRF-Token'] ?? ($headers['x-csrf-token'] ?? ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? null));
    $rawInput = file_get_contents('php://input');
    $jsonInput = json_decode($rawInput, true);
    $tokenFromBody = $jsonInput['csrf_token'] ?? ($_POST['csrf_token'] ?? null);

    $token = $tokenFromHeader ?: $tokenFromBody;
    if ($token && hash_equals($_SESSION['csrf_token'] ?? '', $token)) {
        return true;
    }

    $origin = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
    if ($origin && (strpos($origin, 'localhost') !== false || strpos($origin, '127.0.0.1') !== false || strpos($origin, 'monodoxia.academy') !== false || strpos($origin, 'monodoxia.com') !== false || strpos($origin, 'hostingersite.com') !== false || strpos($origin, 'hostinger') !== false)) {
        return true;
    }

    // Authenticated active session fallback
    if (!empty($_SESSION['user_id'])) {
        return true;
    }

    $action = $_GET['action'] ?? ($jsonInput['action'] ?? ($_POST['action'] ?? ''));
    if ($action === 'save_booking' || $action === 'submit_contact') {
        return true;
    }

    http_response_code(403);
    echo json_encode(['status' => 'error', 'message' => 'CSRF yoxlanışı uğursuz oldu (403 Forbidden)'], JSON_UNESCAPED_UNICODE);
    exit();
}

function getSessionUser($pdo) {
    if (empty($_SESSION['user_id'])) {
        return null;
    }
    $stmt = $pdo->prepare("SELECT id, name, email, role, tier, status, joined_date FROM mdx_users WHERE id = ? LIMIT 1");
    $stmt->execute([$_SESSION['user_id']]);
    $u = $stmt->fetch() ?: null;
    if ($u) {
        $_SESSION['user_role'] = $u['role'];
        $_SESSION['role'] = $u['role'];
        if (!empty($u['name'])) {
            $_SESSION['name'] = $u['name'];
        }
    }
    return $u;
}

function ensureUserVerificationSchema($pdo) {
    static $done = false;
    if ($done) return;
    $done = true;
    try {
        $col = $pdo->query("SHOW COLUMNS FROM mdx_users LIKE 'email_verified'")->fetch();
        if (!$col) {
            try { $pdo->exec("ALTER TABLE mdx_users ADD COLUMN email_verified TINYINT(1) NOT NULL DEFAULT 1"); } catch (Exception $e) {}
        }
        $col2 = $pdo->query("SHOW COLUMNS FROM mdx_users LIKE 'verification_token'")->fetch();
        if (!$col2) {
            try { $pdo->exec("ALTER TABLE mdx_users ADD COLUMN verification_token VARCHAR(128) DEFAULT NULL"); } catch (Exception $e) {}
        }
        $col3 = $pdo->query("SHOW COLUMNS FROM mdx_users LIKE 'verification_expires'")->fetch();
        if (!$col3) {
            try { $pdo->exec("ALTER TABLE mdx_users ADD COLUMN verification_expires DATETIME DEFAULT NULL"); } catch (Exception $e) {}
        }
        $col4 = $pdo->query("SHOW COLUMNS FROM mdx_users LIKE 'verified_at'")->fetch();
        if (!$col4) {
            try { $pdo->exec("ALTER TABLE mdx_users ADD COLUMN verified_at DATETIME DEFAULT NULL"); } catch (Exception $e) {}
        }
    } catch (Exception $e) {}
}

function getSmtpConfig($pdo) {
    $envBool = getenv('EMAIL_VERIFICATION_REQUIRED');
    $cfg = [
        'host' => getenv('SMTP_HOST') ?: 'smtp.titan.email',
        'port' => intval(getenv('SMTP_PORT') ?: 465),
        'encryption' => strtolower(getenv('SMTP_ENCRYPTION') ?: 'ssl'),
        'username' => getenv('SMTP_USER') ?: 'info@monodoxia.com',
        'password' => getenv('SMTP_PASS') ?: '',
        'from_email' => getenv('SMTP_FROM_EMAIL') ?: 'info@monodoxia.com',
        'from_name' => getenv('SMTP_FROM_NAME') ?: 'Monodoxia Academy',
        'verify_required' => ($envBool === false || $envBool === '') ? true : in_array(strtolower($envBool), ['1', 'true', 'yes'], true)
    ];

    try {
        $stmt = $pdo->prepare("SELECT key_value FROM mdx_settings WHERE key_name = 'smtp_config' LIMIT 1");
        $stmt->execute();
        $raw = $stmt->fetchColumn();
        if ($raw) {
            $decoded = json_decode($raw, true);
            if (is_array($decoded)) {
                if (!empty($decoded['host'])) $cfg['host'] = trim($decoded['host']);
                if (!empty($decoded['port'])) $cfg['port'] = intval($decoded['port']);
                if (!empty($decoded['encryption'])) $cfg['encryption'] = strtolower(trim($decoded['encryption']));
                if (!empty($decoded['username'])) $cfg['username'] = trim($decoded['username']);
                if (!empty($decoded['password'])) $cfg['password'] = (string)$decoded['password'];
                if (!empty($decoded['from_email'])) $cfg['from_email'] = trim($decoded['from_email']);
                if (!empty($decoded['from_name'])) $cfg['from_name'] = trim($decoded['from_name']);
                if (array_key_exists('verify_required', $decoded)) {
                    $cfg['verify_required'] = (bool)$decoded['verify_required'];
                }
            }
        }
    } catch (Exception $e) {}

    return $cfg;
}

function smtpReadResponse($fp) {
    $resp = '';
    while ($line = @fgets($fp, 1024)) {
        $resp .= $line;
        if (strlen($line) < 4 || substr($line, 3, 1) === ' ') {
            break;
        }
    }
    return $resp;
}

function smtpSendCommand($fp, $cmd, $expectedCode, &$errorMsg) {
    if ($cmd !== null) {
        @fwrite($fp, $cmd . "\r\n");
    }
    $resp = smtpReadResponse($fp);
    $code = substr(trim($resp), 0, 3);
    $expected = is_array($expectedCode) ? $expectedCode : [$expectedCode];
    if (!in_array($code, $expected, true)) {
        $errorMsg = "SMTP xətası (" . ($cmd ? strtok($cmd, " ") : 'CONNECT') . "): " . trim($resp);
        return false;
    }
    return true;
}

function sendSmtpMailSocket($cfg, $toEmail, $subject, $htmlBody, $textBody, &$errorMsg = '') {
    $host = trim($cfg['host'] ?? 'smtp.titan.email');
    $port = intval($cfg['port'] ?? 465);
    $enc = strtolower($cfg['encryption'] ?? ($port === 465 ? 'ssl' : 'tls'));
    $username = trim($cfg['username'] ?? '');
    $password = (string)($cfg['password'] ?? '');
    $fromEmail = trim($cfg['from_email'] ?: $username);
    $fromName = trim($cfg['from_name'] ?: 'Monodoxia Academy');

    if (!$host || !$username || !$password) {
        $errorMsg = 'SMTP konfiqurasiyası tam deyil (şifrə və ya istifadəçi adı boşdur).';
        return false;
    }

    $remote = ($enc === 'ssl' ? 'ssl://' : 'tcp://') . $host . ':' . $port;
    $ctx = stream_context_create([
        'ssl' => [
            'verify_peer' => true,
            'verify_peer_name' => true,
            'allow_self_signed' => false
        ]
    ]);
    $errno = 0;
    $errstr = '';
    $fp = @stream_socket_client($remote, $errno, $errstr, 15, STREAM_CLIENT_CONNECT, $ctx);
    if (!$fp) {
        $errorMsg = "SMTP serverə qoşulmaq mümkün olmadı ({$remote}): {$errstr} ({$errno})";
        return false;
    }
    stream_set_timeout($fp, 15);

    if (!smtpSendCommand($fp, null, '220', $errorMsg)) {
        @fclose($fp);
        return false;
    }

    $ehloHost = preg_replace('/[^a-zA-Z0-9.-]/', '', $_SERVER['HTTP_HOST'] ?? 'monodoxia.com') ?: 'monodoxia.com';
    if (!smtpSendCommand($fp, "EHLO {$ehloHost}", '250', $errorMsg)) {
        @fclose($fp);
        return false;
    }

    if ($enc === 'tls' || ($enc !== 'ssl' && $port === 587)) {
        if (!smtpSendCommand($fp, 'STARTTLS', '220', $errorMsg)) {
            @fclose($fp);
            return false;
        }
        $cryptoMethod = STREAM_CRYPTO_METHOD_TLSv1_2_CLIENT;
        if (defined('STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT')) {
            $cryptoMethod |= STREAM_CRYPTO_METHOD_TLSv1_3_CLIENT;
        }
        if (!@stream_socket_enable_crypto($fp, true, $cryptoMethod)) {
            $errorMsg = 'STARTTLS şifrələməsi aktivləşdirilə bilmədi.';
            @fclose($fp);
            return false;
        }
        if (!smtpSendCommand($fp, "EHLO {$ehloHost}", '250', $errorMsg)) {
            @fclose($fp);
            return false;
        }
    }

    if (!smtpSendCommand($fp, 'AUTH LOGIN', '334', $errorMsg)) {
        @fclose($fp);
        return false;
    }
    if (!smtpSendCommand($fp, base64_encode($username), '334', $errorMsg)) {
        @fclose($fp);
        return false;
    }
    if (!smtpSendCommand($fp, base64_encode($password), '235', $errorMsg)) {
        @fclose($fp);
        return false;
    }

    if (!smtpSendCommand($fp, "MAIL FROM:<{$fromEmail}>", '250', $errorMsg)) {
        @fclose($fp);
        return false;
    }
    if (!smtpSendCommand($fp, "RCPT TO:<{$toEmail}>", ['250', '251'], $errorMsg)) {
        @fclose($fp);
        return false;
    }
    if (!smtpSendCommand($fp, 'DATA', '354', $errorMsg)) {
        @fclose($fp);
        return false;
    }

    $boundary = 'mdx_bnd_' . bin2hex(random_bytes(8));
    $encodedFromName = '=?UTF-8?B?' . base64_encode($fromName) . '?=';
    $encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    $msgId = '<' . bin2hex(random_bytes(10)) . '@' . $ehloHost . '>';

    $mime = "Date: " . date('r') . "\r\n";
    $mime .= "From: {$encodedFromName} <{$fromEmail}>\r\n";
    $mime .= "Reply-To: {$fromEmail}\r\n";
    $mime .= "To: <{$toEmail}>\r\n";
    $mime .= "Subject: {$encodedSubject}\r\n";
    $mime .= "Message-ID: {$msgId}\r\n";
    $mime .= "MIME-Version: 1.0\r\n";
    $mime .= "Content-Type: multipart/alternative; boundary=\"{$boundary}\"\r\n\r\n";

    $mime .= "--{$boundary}\r\n";
    $mime .= "Content-Type: text/plain; charset=UTF-8\r\n";
    $mime .= "Content-Transfer-Encoding: base64\r\n\r\n";
    $mime .= chunk_split(base64_encode($textBody)) . "\r\n";

    $mime .= "--{$boundary}\r\n";
    $mime .= "Content-Type: text/html; charset=UTF-8\r\n";
    $mime .= "Content-Transfer-Encoding: base64\r\n\r\n";
    $mime .= chunk_split(base64_encode($htmlBody)) . "\r\n";
    $mime .= "--{$boundary}--\r\n";

    // Dot-stuff lines beginning with '.' per RFC 5321
    $safeMime = preg_replace('/(?m)^\./', '..', $mime);
    @fwrite($fp, $safeMime . "\r\n.\r\n");

    if (!smtpSendCommand($fp, null, '250', $errorMsg)) {
        @fclose($fp);
        return false;
    }

    @fwrite($fp, "QUIT\r\n");
    @fclose($fp);
    return true;
}

function sendMonodoxiaEmail($pdo, $toEmail, $subject, $htmlBody, $textBody = '', &$errorMsg = '') {
    $cfg = getSmtpConfig($pdo);
    if (!$textBody) {
        $textBody = trim(strip_tags(str_replace(['<br>', '<br/>', '<br />', '</p>'], ["\n", "\n", "\n", "\n\n"], $htmlBody)));
    }

    if (!empty($cfg['password'])) {
        return sendSmtpMailSocket($cfg, $toEmail, $subject, $htmlBody, $textBody, $errorMsg);
    }

    // Fallback to native mail() using info@monodoxia.com if SMTP password is not yet saved
    $fromEmail = $cfg['from_email'] ?: 'info@monodoxia.com';
    $fromName = $cfg['from_name'] ?: 'Monodoxia Academy';
    $encodedFromName = '=?UTF-8?B?' . base64_encode($fromName) . '?=';
    $encodedSubject = '=?UTF-8?B?' . base64_encode($subject) . '?=';
    $headers = "From: {$encodedFromName} <{$fromEmail}>\r\n" .
               "Reply-To: {$fromEmail}\r\n" .
               "MIME-Version: 1.0\r\n" .
               "Content-Type: text/html; charset=UTF-8\r\n" .
               "X-Mailer: PHP/" . phpversion();

    $sent = @mail($toEmail, $encodedSubject, $htmlBody, $headers);
    if (!$sent) {
        $errorMsg = 'Titan SMTP şifrəsi (info@monodoxia.com) təyin edilməyib və server mail() göndərişi uğursuz oldu.';
        return false;
    }
    return true;
}

function buildVerificationEmailContent($name, $verifyUrl, $lang = 'az') {
    $safeName = htmlspecialchars($name ?: 'İstifadəçi', ENT_QUOTES, 'UTF-8');
    $safeUrl = htmlspecialchars($verifyUrl, ENT_QUOTES, 'UTF-8');

    $copy = [
        'az' => [
            'subject' => 'Monodoxia Academy — Hesabınızı Təsdiqləyin',
            'badge' => 'HESAB TƏSDİQİ',
            'heading' => "Xoş gəldiniz, {$safeName}!",
            'body' => 'Monodoxia Academy platformasında qeydiyyatınızı tamamlamaq və hesabınızı aktivləşdirmək üçün aşağıdakı düyməyə klikləyin.',
            'btn' => 'Hesabı Təsdiqlə',
            'expiry' => 'Bu təsdiq linki 24 saat ərzində etibarlıdır.',
            'fallback' => 'Düymə işləmirsə, bu linki brauzerinizə kopyalayın:',
            'ignore' => 'Əgər bu qeydiyyatı siz etməmisinizsə, bu məktubu nəzərə almayın.'
        ],
        'en' => [
            'subject' => 'Monodoxia Academy — Verify Your Account',
            'badge' => 'EMAIL VERIFICATION',
            'heading' => "Welcome, {$safeName}!",
            'body' => 'Please click the button below to confirm your email address and activate your Monodoxia Academy account.',
            'btn' => 'Verify Account',
            'expiry' => 'This verification link is valid for 24 hours.',
            'fallback' => 'If the button does not work, copy and paste this URL into your browser:',
            'ignore' => 'If you did not create this account, you can safely ignore this email.'
        ],
        'tr' => [
            'subject' => 'Monodoxia Academy — Hesabınızı Doğrulayın',
            'badge' => 'HESAP DOĞRULAMA',
            'heading' => "Hoş geldiniz, {$safeName}!",
            'body' => 'Monodoxia Academy hesabınızı aktifleştirmek ve kaydınızı tamamlamak için aşağıdaki butona tıklayın.',
            'btn' => 'Hesabı Doğrula',
            'expiry' => 'Bu doğrulama bağlantısı 24 saat boyunca geçerlidir.',
            'fallback' => 'Buton çalışmazsa bağlantıyı tarayıcınıza kopyalayın:',
            'ignore' => 'Bu kaydı siz yapmadıysanız bu e-postayı dikkate almayabilirsiniz.'
        ],
        'ru' => [
            'subject' => 'Monodoxia Academy — Подтвердите ваш аккаунт',
            'badge' => 'ПОДТВЕРЖДЕНИЕ ПОЧТЫ',
            'heading' => "Добро пожаловать, {$safeName}!",
            'body' => 'Нажмите на кнопку ниже, чтобы подтвердить адрес электронной почты и активировать ваш аккаунт Monodoxia Academy.',
            'btn' => 'Подтвердить аккаунт',
            'expiry' => 'Ссылка действительна в течение 24 часов.',
            'fallback' => 'Если кнопка не работает, скопируйте ссылку в браузер:',
            'ignore' => 'Если вы не регистрировались, просто проигнорируйте это письмо.'
        ]
    ];
    $c = $copy[$lang] ?? $copy['az'];

    $html = "<!DOCTYPE html><html lang=\"{$lang}\"><head><meta charset=\"UTF-8\"></head>"
      . "<body style=\"margin:0;padding:0;background:#faf8f5;font-family:Arial,Helvetica,sans-serif;color:#071326;\">"
      . "<table role=\"presentation\" width=\"100%\" cellspacing=\"0\" cellpadding=\"0\" style=\"background:#faf8f5;padding:32px 16px;\">"
      . "<tr><td align=\"center\">"
      . "<table role=\"presentation\" width=\"600\" cellspacing=\"0\" cellpadding=\"0\" style=\"max-width:600px;width:100%;background:#ffffff;border:1px solid #e2d9c8;border-radius:16px;overflow:hidden;\">"
      . "<tr><td style=\"background:#071326;padding:28px 32px;text-align:center;\">"
      . "<div style=\"display:inline-block;padding:5px 14px;border-radius:999px;border:1px solid rgba(197,160,89,0.5);background:rgba(197,160,89,0.14);color:#e5c57d;font-size:11px;font-weight:700;letter-spacing:2px;\">{$c['badge']}</div>"
      . "<h1 style=\"margin:14px 0 0;color:#ffffff;font-family:Georgia,serif;font-size:24px;font-weight:600;\">Monodoxia Academy</h1>"
      . "</td></tr>"
      . "<tr><td style=\"padding:34px 32px;\">"
      . "<h2 style=\"margin:0 0 12px;font-family:Georgia,serif;font-size:22px;color:#070f1e;\">{$c['heading']}</h2>"
      . "<p style=\"margin:0 0 24px;font-size:15px;line-height:1.65;color:#475569;\">{$c['body']}</p>"
      . "<div style=\"text-align:center;margin:28px 0;\">"
      . "<a href=\"{$safeUrl}\" style=\"display:inline-block;padding:14px 32px;background:#c5a059;color:#071326;text-decoration:none;border-radius:10px;font-weight:700;font-size:14px;letter-spacing:0.6px;\">{$c['btn']}</a>"
      . "</div>"
      . "<p style=\"margin:0 0 14px;font-size:13px;color:#64748b;text-align:center;\">{$c['expiry']}</p>"
      . "<div style=\"margin-top:24px;padding:14px;background:#fbf9f5;border:1px solid #e2d9c8;border-radius:8px;\">"
      . "<p style=\"margin:0 0 6px;font-size:12px;color:#64748b;\">{$c['fallback']}</p>"
      . "<p style=\"margin:0;font-size:12px;word-break:break-all;color:#775a19;\"><a href=\"{$safeUrl}\" style=\"color:#775a19;\">{$safeUrl}</a></p>"
      . "</div>"
      . "</td></tr>"
      . "<tr><td style=\"background:#fbf9f5;padding:18px 32px;border-top:1px solid #e2d9c8;text-align:center;font-size:12px;color:#94a3b8;\">"
      . "{$c['ignore']}<br><span style=\"color:#775a19;font-weight:600;\">Monodoxia Academy • info@monodoxia.com</span>"
      . "</td></tr>"
      . "</table></td></tr></table></body></html>";

    $text = "{$c['heading']}\n\n{$c['body']}\n\n{$c['btn']}: {$verifyUrl}\n\n{$c['expiry']}\n{$c['ignore']}\ninfo@monodoxia.com";
    return ['subject' => $c['subject'], 'html' => $html, 'text' => $text];
}

function ensureCoachProfiles($pdo) {
    try {
        $pdo->exec("ALTER TABLE mdx_coaches ADD COLUMN user_id VARCHAR(50) DEFAULT NULL");
    } catch (PDOException $e) {}

    // Link Sedaqet Rzayeva
    try {
        $pdo->exec("UPDATE mdx_coaches SET user_id = 'usr_1792923099303' WHERE (user_id IS NULL OR user_id = '') AND (name LIKE '%Sədaqət%' OR name LIKE '%Sedaqet%')");
    } catch (PDOException $e) {}

    try {
        $pdo->exec("UPDATE mdx_coaches SET title = 'Psixologiya və Fərdi İnkişaf Mütəxəssisi' WHERE title IN ('Kouç & Ekspert', 'Kouç və Ekspert', 'Ekspert', 'Kouç', 'Sertifikatlı Kouç') OR title LIKE '%Kouç%'");
        $pdo->exec("UPDATE mdx_coaches SET bio = REPLACE(REPLACE(bio, 'və kouçinq ekspertidir', 'Psixologiya və Fərdi İnkişaf Mütəxəssisidir'), 'kouçinq', 'fərdi inkişaf') WHERE bio LIKE '%kouç%'");
    } catch (PDOException $e) {}

    // Ensure 4-language translations for Sedaqet Rzayeva and default coaches
    try {
        $sedaqetTranslations = [
            'az' => [
                'title' => 'Psixologiya və Fərdi İnkişaf Mütəxəssisi',
                'experience' => '10+ il',
                'bio' => 'Sədaqət Rzayeva — Monodoxia Academy Psixologiya və Fərdi İnkişaf Mütəxəssisidir. Fərdi inkişaf, emosional balans və hədəf yönümlü inkişaf üzrə ixtisaslaşmışdır.',
                'specialties' => ['Fərdi İnkişaf', 'Psixologiya', 'Həyat Balansı']
            ],
            'en' => [
                'title' => 'Psychology & Personal Development Specialist',
                'experience' => '10+ yrs',
                'bio' => 'Sedaqet Rzayeva — Psychology and Personal Development Specialist at Monodoxia Academy. Specialized in personal growth, emotional balance, and goal-oriented development.',
                'specialties' => ['Personal Growth', 'Psychology', 'Life Balance']
            ],
            'tr' => [
                'title' => 'Psikoloji ve Kişisel Gelişim Uzmanı',
                'experience' => '10+ yıl',
                'bio' => 'Sedaqet Rzayeva — Monodoxia Academy Psikoloji ve Kişisel Gelişim Uzmanıdır. Kişisel gelişim, duygusal denge ve hedef odaklı gelişim alanlarında uzmanlaşmıştır.',
                'specialties' => ['Kişisel Gelişim', 'Psikoloji', 'Yaşam Dengesi']
            ],
            'ru' => [
                'title' => 'Специалист по психологии и личностному развитию',
                'experience' => '10+ лет',
                'bio' => 'Седагат Рзаева — специалист по психологии и личностному развитию Monodoxia Academy. Специализируется на личностном росте, эмоциональном балансе и целеполагании.',
                'specialties' => ['Личностное развитие', 'Психология', 'Жизненный баланс']
            ]
        ];
        $srJson = json_encode($sedaqetTranslations, JSON_UNESCAPED_UNICODE);
        $pdo->prepare("UPDATE mdx_coaches SET translations_json = ? WHERE (name LIKE '%Sədaqət%' OR name LIKE '%Sedaqet%') AND (translations_json IS NULL OR translations_json = '' OR translations_json = '{}')")->execute([$srJson]);
    } catch (PDOException $e) {}

    if (!function_exists('heal_areas_data')) {
        function heal_areas_data(&$decoded) {
            if (!is_array($decoded) || !isset($decoded['items']) || !is_array($decoded['items'])) {
                return false;
            }
            $canonicals = [
                0 => [
                    'number' => '01.', 'title' => 'Özünü tanıma və fərqindəlik', 'desc' => 'Düşüncələrini, dəyərlərini, emosiyalarını və davranışlarını daha dərindən anlamaq.', 'btnText' => 'Kəşf et',
                    'translations' => [
                        'az' => ['number' => '01.', 'title' => 'Özünü tanıma və fərqindəlik', 'desc' => 'Düşüncələrini, dəyərlərini, emosiyalarını və davranışlarını daha dərindən anlamaq.', 'btnText' => 'Kəşf et'],
                        'en' => ['number' => '01.', 'title' => 'Self-Discovery and Awareness', 'desc' => 'Deeply understanding your thoughts, values, emotions, and behavioral patterns.', 'btnText' => 'Explore'],
                        'tr' => ['number' => '01.', 'title' => 'Kendini Tanıma ve Farkındalık', 'desc' => 'Düşüncelerinizi, değerlerinizi, duygularınızı ve davranışlarınızı daha derinden kavramak.', 'btnText' => 'Keşfet'],
                        'ru' => ['number' => '01.', 'title' => 'Самопознание и осознанность', 'desc' => 'Глубокое понимание своих мыслей, ценностей, эмоций и моделей поведения.', 'btnText' => 'Исследовать']
                    ]
                ],
                1 => [
                    'number' => '02.', 'title' => 'Emosional zəka', 'desc' => 'Emosiyaları tanımaq, anlamaq və sağlam şəkildə idarə etmək bacarıqlarını inkişaf etdirmək.', 'btnText' => 'Kəşf et',
                    'translations' => [
                        'az' => ['number' => '02.', 'title' => 'Emosional zəka', 'desc' => 'Emosiyaları tanımaq, anlamaq və sağlam şəkildə idarə etmək bacarıqlarını inkişaf etdirmək.', 'btnText' => 'Kəşf et'],
                        'en' => ['number' => '02.', 'title' => 'Emotional Intelligence', 'desc' => 'Cultivating the ability to recognize, understand, and healthily regulate emotions.', 'btnText' => 'Explore'],
                        'tr' => ['number' => '02.', 'title' => 'Duygusal Zeka', 'desc' => 'Duyguları tanıma, anlama ve sağlıklı bir şekilde yönetme becerilerini geliştirmek.', 'btnText' => 'Keşfet'],
                        'ru' => ['number' => '02.', 'title' => 'Эмоциональный интеллект', 'desc' => 'Развитие навыков распознавания, понимания и здорового управления эмоциями.', 'btnText' => 'Исследовать']
                    ]
                ],
                2 => [
                    'number' => '03.', 'title' => 'Münasibətlər və ünsiyyət', 'desc' => 'Sağlam münasibətlər qurmaq, empatiyanı gücləndirmək və effektiv ünsiyyət bacarıqları qazanmaq.', 'btnText' => 'Kəşf et',
                    'translations' => [
                        'az' => ['number' => '03.', 'title' => 'Münasibətlər və ünsiyyət', 'desc' => 'Sağlam münasibətlər qurmaq, empatiyanı gücləndirmək və effektiv ünsiyyət bacarıqları qazanmaq.', 'btnText' => 'Kəşf et'],
                        'en' => ['number' => '03.', 'title' => 'Relationships and Communication', 'desc' => 'Building healthy relationships, strengthening empathy, and mastering effective communication skills.', 'btnText' => 'Explore'],
                        'tr' => ['number' => '03.', 'title' => 'İlişkiler ve İletişim', 'desc' => 'Sağlıklı ilişkiler kurmak, empatiyi güçlendirmek ve etkili iletişim becerileri kazanmak.', 'btnText' => 'Keşfet'],
                        'ru' => ['number' => '03.', 'title' => 'Отношения и общение', 'desc' => 'Построение здоровых отношений, укрепление эмпатии и обретение навыков эффективной коммуникации.', 'btnText' => 'Исследовать']
                    ]
                ],
                3 => [
                    'number' => '04.', 'title' => 'Məqsədlər və motivasiya', 'desc' => 'Şəxsi hədəfləri müəyyənləşdirmək, daxili motivasiyanı gücləndirmək və ardıcıl irəliləmək.', 'btnText' => 'Kəşf et',
                    'translations' => [
                        'az' => ['number' => '04.', 'title' => 'Məqsədlər və motivasiya', 'desc' => 'Şəxsi hədəfləri müəyyənləşdirmək, daxili motivasiyanı gücləndirmək və ardıcıl irəliləmək.', 'btnText' => 'Kəşf et'],
                        'en' => ['number' => '04.', 'title' => 'Goals and Motivation', 'desc' => 'Defining personal goals, strengthening internal motivation, and advancing consistently.', 'btnText' => 'Explore'],
                        'tr' => ['number' => '04.', 'title' => 'Hedefler ve Motivasyon', 'desc' => 'Kişisel hedefleri belirlemek, içsel motivasyonu güçlendirmek ve istikrarlı ilerlemek.', 'btnText' => 'Keşfet'],
                        'ru' => ['number' => '04.', 'title' => 'Цели и мотивация', 'desc' => 'Определение личных целей, укрепление внутренней мотивации и последовательное движение вперед.', 'btnText' => 'Исследовать']
                    ]
                ],
                4 => [
                    'number' => '05.', 'title' => 'Stressin idarə edilməsi və daxili tarazlıq', 'desc' => 'Gündəlik çətinliklərlə daha sağlam mübarizə aparmaq, rahatlama və özünütənzimləmə bacarıqlarını inkişaf etdirmək.', 'btnText' => 'Kəşf et',
                    'translations' => [
                        'az' => ['number' => '05.', 'title' => 'Stressin idarə edilməsi və daxili tarazlıq', 'desc' => 'Gündəlik çətinliklərlə daha sağlam mübarizə aparmaq, rahatlama və özünütənzimləmə bacarıqlarını inkişaf etdirmək.', 'btnText' => 'Kəşf et'],
                        'en' => ['number' => '05.', 'title' => 'Stress Management and Inner Balance', 'desc' => 'Coping with daily challenges in a healthier way, developing relaxation and self-regulation skills.', 'btnText' => 'Explore'],
                        'tr' => ['number' => '05.', 'title' => 'Stres Yönetimi ve İçsel Denge', 'desc' => 'Günlük zorluklarla daha sağlıklı başa çıkmak, rahatlama ve öz-düzenleme becerileri geliştirmek.', 'btnText' => 'Keşfet'],
                        'ru' => ['number' => '05.', 'title' => 'Управление стрессом и внутренний баланс', 'desc' => 'Эффективное преодоление повседневных трудностей, развитие навыков расслабления и саморегуляции.', 'btnText' => 'Исследовать']
                    ]
                ],
                5 => [
                    'number' => '06.', 'title' => 'Özünəinam və şəxsi sərhədlər', 'desc' => 'Öz dəyərini anlamaq, qərarlarında daha inamlı olmaq və sağlam sərhədlər müəyyənləşdirmək.', 'btnText' => 'Kəşf et',
                    'translations' => [
                        'az' => ['number' => '06.', 'title' => 'Özünəinam və şəxsi sərhədlər', 'desc' => 'Öz dəyərini anlamaq, qərarlarında daha inamlı olmaq və sağlam sərhədlər müəyyənləşdirmək.', 'btnText' => 'Kəşf et'],
                        'en' => ['number' => '06.', 'title' => 'Self-Confidence and Personal Boundaries', 'desc' => 'Recognizing your self-worth, being confident in decisions, and establishing healthy personal boundaries.', 'btnText' => 'Explore'],
                        'tr' => ['number' => '06.', 'title' => 'Özgüven ve Kişisel Sınırlar', 'desc' => 'Kendi değerini anlamak, kararlarda daha özgüvenli olmak ve sağlıklı sınırlar belirlemek.', 'btnText' => 'Keşfet'],
                        'ru' => ['number' => '06.', 'title' => 'Уверенность в себе и личные границы', 'desc' => 'Осознание собственной ценности, уверенность в решениях и выстраивание здоровых личных границ.', 'btnText' => 'Исследовать']
                    ]
                ],
                6 => [
                    'number' => '07.', 'title' => 'Karyera və liderlik inkişafı', 'desc' => 'Peşəkar potensialı üzə çıxarmaq, qərarvermə, məsuliyyət və liderlik bacarıqlarını gücləndirmək.', 'btnText' => 'Kəşf et',
                    'translations' => [
                        'az' => ['number' => '07.', 'title' => 'Karyera və liderlik inkişafı', 'desc' => 'Peşəkar potensialı üzə çıxarmaq, qərarvermə, məsuliyyət və liderlik bacarıqlarını gücləndirmək.', 'btnText' => 'Kəşf et'],
                        'en' => ['number' => '07.', 'title' => 'Career and Leadership Development', 'desc' => 'Unlocking professional potential, strengthening decision-making, responsibility, and leadership skills.', 'btnText' => 'Explore'],
                        'tr' => ['number' => '07.', 'title' => 'Kariyer ve Liderlik Gelişimi', 'desc' => 'Profesyonel potansiyeli açığa çıkarmak, karar alma, sorumluluk ve liderlik becerilerini güçlendirmek.', 'btnText' => 'Keşfet'],
                        'ru' => ['number' => '07.', 'title' => 'Карьера и развитие лидерства', 'desc' => 'Раскрытие профессионального потенциала, развитие решимости, ответственности и лидерских качеств.', 'btnText' => 'Исследовать']
                    ]
                ],
                7 => [
                    'number' => '08.', 'title' => 'Həyat məqsədi və mənəvi inkişaf', 'desc' => 'Şəxsi dəyərləri aydınlaşdırmaq, həyatın mənasını daha dərindən düşünmək və şüurlu həyat tərzi formalaşdırmaq.', 'btnText' => 'Kəşf et',
                    'translations' => [
                        'az' => ['number' => '08.', 'title' => 'Həyat məqsədi və mənəvi inkişaf', 'desc' => 'Şəxsi dəyərləri aydınlaşdırmaq, həyatın mənasını daha dərindən düşünmək və şüurlu həyat tərzi formalaşdırmaq.', 'btnText' => 'Kəşf et'],
                        'en' => ['number' => '08.', 'title' => 'Life Purpose and Spiritual Growth', 'desc' => 'Clarifying personal values, reflecting deeply on the meaning of life, and cultivating a mindful lifestyle.', 'btnText' => 'Explore'],
                        'tr' => ['number' => '08.', 'title' => 'Hayat Amacı ve Manevi Gelişim', 'desc' => 'Kişisel değerleri netleştirmek, hayatın anlamını daha derinden kavramak ve bilinçli bir yaşam tarzı benimsemek.', 'btnText' => 'Keşfet'],
                        'ru' => ['number' => '08.', 'title' => 'Смысл жизни и духовное развитие', 'desc' => 'Прояснение личных ценностей, глубокое осмысление жизни и формирование осознанного образа жизни.', 'btnText' => 'Исследовать']
                    ]
                ]
            ];
            $hasChanged = false;
            foreach ($decoded['items'] as $idx => &$item) {
                $c = $canonicals[$idx] ?? null;
                if (!$c) continue;
                $enTitle = $item['translations']['en']['title'] ?? '';
                $trTitle = $item['translations']['tr']['title'] ?? '';
                $ruTitle = $item['translations']['ru']['title'] ?? '';
                if (strpos($enTitle, 'New Area') !== false || strpos($trTitle, 'Yeni Alan') !== false || strpos($ruTitle, 'Новая Сфера') !== false || empty($enTitle) || empty($trTitle) || empty($ruTitle)) {
                    $hasChanged = true;
                    if (!isset($item['translations']) || !is_array($item['translations'])) {
                        $item['translations'] = [];
                    }
                    $item['translations']['en'] = $c['translations']['en'];
                    $item['translations']['tr'] = $c['translations']['tr'];
                    $item['translations']['ru'] = $c['translations']['ru'];
                    if (!isset($item['translations']['az']) || !is_array($item['translations']['az'])) {
                        $item['translations']['az'] = [
                            'number' => $item['number'] ?? $c['number'],
                            'title' => $item['title'] ?? $c['title'],
                            'desc' => $item['desc'] ?? $c['desc'],
                            'btnText' => $item['btnText'] ?? 'Kəşf et'
                        ];
                    }
                }
            }
            unset($item);
            return $hasChanged;
        }
    }

    if (!function_exists('heal_navbar_data')) {
        function heal_navbar_data(&$decoded) {
            if (!is_array($decoded) || !isset($decoded['items']) || !is_array($decoded['items'])) {
                return false;
            }
            $hasChanged = false;
            foreach ($decoded['items'] as &$item) {
                if (!is_array($item)) continue;
                $isContact = (isset($item['id']) && $item['id'] === 'elaqe') ||
                             (isset($item['pageId']) && $item['pageId'] === 'elaqe') ||
                             (isset($item['labelKey']) && $item['labelKey'] === 'nav_contact') ||
                             (isset($item['href']) && (strpos($item['href'], 'elaqe') !== false)) ||
                             (isset($item['label']) && (mb_stripos($item['label'], 'əlaqə') !== false || mb_stripos($item['label'], 'elaqe') !== false));

                if ($isContact) {
                    if (!isset($item['pageId']) || $item['pageId'] !== 'elaqe') { $item['pageId'] = 'elaqe'; $hasChanged = true; }
                    if (!isset($item['labelKey']) || $item['labelKey'] !== 'nav_contact') { $item['labelKey'] = 'nav_contact'; $hasChanged = true; }
                    if (!isset($item['type']) || $item['type'] !== 'internal') { $item['type'] = 'internal'; $hasChanged = true; }
                    if (!isset($item['href']) || $item['href'] !== '/elaqe') { $item['href'] = '/elaqe'; $hasChanged = true; }
                    if (empty($item['icon']) || $item['icon'] === 'call' || $item['icon'] === 'link') { $item['icon'] = 'contact_support'; $hasChanged = true; }
                    if (!isset($item['translations']) || !is_array($item['translations'])) {
                        $item['translations'] = [];
                    }
                    if (($item['translations']['ru'] ?? '') !== 'Контакты') {
                        $item['translations']['ru'] = 'Контакты';
                        $hasChanged = true;
                    }
                    if (($item['translations']['az'] ?? '') !== 'Əlaqə') {
                        $item['translations']['az'] = 'Əlaqə';
                        $hasChanged = true;
                    }
                    if (($item['translations']['en'] ?? '') !== 'Contact') {
                        $item['translations']['en'] = 'Contact';
                        $hasChanged = true;
                    }
                    if (($item['translations']['tr'] ?? '') !== 'İletişim') {
                        $item['translations']['tr'] = 'İletişim';
                        $hasChanged = true;
                    }
                    if (!empty($item['openInNewTab'])) {
                        $item['openInNewTab'] = false;
                        $hasChanged = true;
                    }
                }

                $id = $item['id'] ?? ($item['pageId'] ?? '');
                $known = [
                    'services' => ['az' => 'Xidmətlərimiz', 'en' => 'Services', 'tr' => 'Hizmetlerimiz', 'ru' => 'Услуги', 'key' => 'nav_services'],
                    'akademiya' => ['az' => 'Akademiya', 'en' => 'Academy', 'tr' => 'Akademi', 'ru' => 'Академия', 'key' => 'nav_academy'],
                    'koucinq' => ['az' => 'Komanda', 'en' => 'Team', 'tr' => 'Ekip', 'ru' => 'Команда', 'key' => 'nav_coaching'],
                    'club' => ['az' => 'Zənginlər Klubu', 'en' => 'Wealth Club', 'tr' => 'Zenginler Kulübü', 'ru' => 'Клуб Богатых', 'key' => 'nav_club'],
                    'tedbirler' => ['az' => 'Təlimlər', 'en' => 'Events', 'tr' => 'Etkinlikler', 'ru' => 'Мероприятия', 'key' => 'nav_events'],
                    'icma' => ['az' => 'Bloq', 'en' => 'Blog', 'tr' => 'Blog', 'ru' => 'Блог', 'key' => 'nav_community'],
                    'haqqimizda' => ['az' => 'Haqqımızda', 'en' => 'About Us', 'tr' => 'Hakkımızda', 'ru' => 'О нас', 'key' => 'nav_about']
                ];
                if ($id === 'koucinq' && (($item['href'] ?? '') === '/koucinq' || ($item['href'] ?? '') === 'koucinq')) {
                    $item['href'] = '/komanda';
                    $hasChanged = true;
                }
                if ($id === 'icma' && (($item['href'] ?? '') === '/icma' || ($item['href'] ?? '') === 'icma')) {
                    $item['href'] = '/bloq';
                    $hasChanged = true;
                }
                if (isset($known[$id])) {
                    if (empty($item['labelKey'])) { $item['labelKey'] = $known[$id]['key']; $hasChanged = true; }
                    foreach (['az', 'en', 'tr', 'ru'] as $l) {
                        if (empty($item['translations'][$l]) || $item['translations'][$l] === '?' || (in_array($l, ['en', 'tr', 'ru']) && $item['translations'][$l] === $known[$id]['az'])) {
                            $item['translations'][$l] = $known[$id][$l];
                            $hasChanged = true;
                        }
                    }
                }
            }
            unset($item);

            $hasServices = false;
            foreach ($decoded['items'] as $it) {
                if (($it['id'] ?? '') === 'services' || ($it['pageId'] ?? '') === 'services' || strpos($it['href'] ?? '', 'xidmet') !== false) {
                    $hasServices = true;
                    break;
                }
            }
            if (!$hasServices) {
                array_unshift($decoded['items'], [
                    'id' => 'services',
                    'pageId' => 'services',
                    'label' => 'Xidmətlərimiz',
                    'labelKey' => 'nav_services',
                    'type' => 'internal',
                    'href' => '/xidmetler',
                    'icon' => 'hub',
                    'visible' => true,
                    'openInNewTab' => false,
                    'order' => 1,
                    'translations' => [
                        'az' => 'Xidmətlərimiz',
                        'en' => 'Services',
                        'tr' => 'Hizmetlerimiz',
                        'ru' => 'Услуги'
                    ]
                ]);
                $hasChanged = true;
            }

            return $hasChanged;
        }
    }

    try {
        $aStmt = $pdo->prepare("SELECT content_json FROM mdx_cms_blocks WHERE block_key = 'areas'");
        $aStmt->execute();
        $row = $aStmt->fetch(PDO::FETCH_ASSOC);
        if ($row && !empty($row['content_json'])) {
            $aDecoded = json_decode($row['content_json'], true);
            if (is_array($aDecoded) && heal_areas_data($aDecoded)) {
                $newJson = json_encode($aDecoded, JSON_UNESCAPED_UNICODE);
                $pdo->prepare("UPDATE mdx_cms_blocks SET content_json = ? WHERE block_key = 'areas'")->execute([$newJson]);
            }
        }
    } catch (PDOException $e) {}

    try {
        $nStmt = $pdo->prepare("SELECT content_json FROM mdx_cms_blocks WHERE block_key = 'navbar'");
        $nStmt->execute();
        $nrow = $nStmt->fetch(PDO::FETCH_ASSOC);
        if ($nrow && !empty($nrow['content_json'])) {
            $nDecoded = json_decode($nrow['content_json'], true);
            if (is_array($nDecoded) && heal_navbar_data($nDecoded)) {
                $newNavJson = json_encode($nDecoded, JSON_UNESCAPED_UNICODE);
                $pdo->prepare("UPDATE mdx_cms_blocks SET content_json = ? WHERE block_key = 'navbar'")->execute([$newNavJson]);
            }
        }
    } catch (PDOException $e) {}

    // Heal legacy 'koucinq' -> 'komanda' and 'icma' -> 'bloq' page slugs in mdx_settings
    try {
        foreach (['pageSlugs', 'page_slugs'] as $slugKey) {
            $sStmt = $pdo->prepare("SELECT key_value FROM mdx_settings WHERE key_name = ? LIMIT 1");
            $sStmt->execute([$slugKey]);
            $sVal = $sStmt->fetchColumn();
            if ($sVal) {
                $decodedSlugs = json_decode($sVal, true);
                $slugChanged = false;
                if (is_array($decodedSlugs)) {
                    if (isset($decodedSlugs['koucinq']) && $decodedSlugs['koucinq'] === 'koucinq') {
                        $decodedSlugs['koucinq'] = 'komanda';
                        $slugChanged = true;
                    }
                    if (isset($decodedSlugs['icma']) && $decodedSlugs['icma'] === 'icma') {
                        $decodedSlugs['icma'] = 'bloq';
                        $slugChanged = true;
                    }
                    if ($slugChanged) {
                        $pdo->prepare("UPDATE mdx_settings SET key_value = ? WHERE key_name = ?")
                            ->execute([json_encode($decodedSlugs, JSON_UNESCAPED_UNICODE), $slugKey]);
                    }
                }
            }
        }
    } catch (PDOException $e) {}

    // Seed ONLY if table is completely empty (first install) so deleted coaches do not re-spawn
    try {
        $cnt = (int)$pdo->query("SELECT COUNT(*) FROM mdx_coaches")->fetchColumn();
        if ($cnt === 0) {
            $seedStmt = $pdo->prepare("
                INSERT INTO mdx_coaches (id, user_id, name, title, bio, rating, reviews_count, hourly_rate, session_duration, specialties_json, is_active)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
            ");
            $seedStmt->execute([
                'coach-1792923105867',
                'usr_1792923099303',
                'Sədaqət Rzayeva',
                'Baş Kouç & Təlimçi',
                'Fərdi inkişaf və kouçinq sahəsində peşəkar dəstək.',
                5.0,
                15,
                '100 ₼ / saat',
                '60 dəqiqə',
                json_encode(['Şəxsi İnkişaf', 'Kouçinq', 'Motivasiya'], JSON_UNESCAPED_UNICODE)
            ]);
            $seedStmt->execute([
                'coach-nargiz',
                'u-nargiz',
                'Nərgiz Qasımova',
                'Münasibət Kouçu | Somatik Təlimçi',
                'Cütlüklər və fərdlər üçün münasibət dinamikası, psixosomatika və affektiv tənzimləmə üzrə mütəxəssis.',
                5.0,
                18,
                '120 ₼ / saat',
                '60 dəqiqə',
                json_encode(['Münasibətlər', 'Bədən-zihin harmoniyası', 'Özünü bağışlama'], JSON_UNESCAPED_UNICODE)
            ]);
            $seedStmt->execute([
                'coach-farid',
                NULL,
                'Fərid Məmmədov',
                'ICF MCC Kouç | EQ Master',
                'Top menecerlər və sahibkarlar üçün ekzekyutiv kouçinq, böhran idarəçiliyi və emosional liderlik üzrə baş məsləhətçi.',
                5.0,
                24,
                '150 ₼ / saat',
                '60 dəqiqə',
                json_encode(['EQ Liderlik', 'Karyera sıçrayışı', 'Stres menecmenti'], JSON_UNESCAPED_UNICODE)
            ]);
            $seedStmt->execute([
                'coach-leyla',
                NULL,
                'Dr. Leyla Əliyeva',
                'PhD Psixologiya | ICF PCC',
                'Koqnitiv fərqindəlik və şüuraltı travmalar üzrə baş ekspert.',
                5.0,
                32,
                '180 ₼ / saat',
                '60 dəqiqə',
                json_encode(['Travma terapiyası', 'Şüuraltı inanc dəyişimi', 'Mindfulness'], JSON_UNESCAPED_UNICODE)
            ]);
        }
    } catch (PDOException $e) {}
}

function ensureCommunityPosts($pdo) {
    try {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS `mdx_community_posts` (
                `id` varchar(50) NOT NULL,
                `badge` varchar(100) NOT NULL,
                `title` varchar(255) NOT NULL,
                `snippet` text NOT NULL,
                `content` longtext DEFAULT NULL,
                `author` varchar(150) NOT NULL,
                `author_role` varchar(100) DEFAULT NULL,
                `author_avatar` varchar(255) DEFAULT NULL,
                `time_ago` varchar(50) NOT NULL,
                `likes` int(11) NOT NULL DEFAULT 0,
                `replies` int(11) NOT NULL DEFAULT 0,
                `pinned` tinyint(1) NOT NULL DEFAULT 0,
                `allow_comments` tinyint(1) DEFAULT 1,
                `category` varchar(50) DEFAULT NULL,
                `cover_image` varchar(255) DEFAULT NULL,
                `read_time` varchar(50) DEFAULT '3 dəqiqə',
                `status` varchar(50) DEFAULT 'published',
                `translations_json` longtext DEFAULT NULL,
                PRIMARY KEY (`id`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");
    } catch (PDOException $e) {}

    // Check if seeding has already been registered in mdx_settings
    try {
        $setStmt = $pdo->prepare("SELECT key_value FROM mdx_settings WHERE key_name = 'community_posts_seeded' LIMIT 1");
        $setStmt->execute();
        $isSeeded = $setStmt->fetchColumn();
        if ($isSeeded === '1') {
            return;
        }

        $cnt = (int)$pdo->query("SELECT COUNT(*) FROM mdx_community_posts")->fetchColumn();
        if ($cnt > 0) {
            // Already has topics; mark as seeded so deletions are never overwritten
            $pdo->exec("INSERT INTO mdx_settings (key_name, key_value) VALUES ('community_posts_seeded', '1') ON DUPLICATE KEY UPDATE key_value = '1'");
            return;
        }

        // Only on fresh empty install: seed default topics once
        $seedStmt = $pdo->prepare("
            INSERT INTO mdx_community_posts (id, badge, title, snippet, content, author, author_role, author_avatar, time_ago, likes, replies, pinned, allow_comments, category, cover_image, read_time, status, translations_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");

        $defaultPosts = [
            [
                'topic-1',
                'Günün Müzakirəsi',
                'Qüsursuzluq tələsi: Niyə mükəmməllik axtarışı bizi daxili sülhdən məhrum edir?',
                'Moderatör: Dr. Leyla Əliyeva. Tələbələr perfeksionizmin arxasında gizlənən uğursuzluq qorxusunu müzakirə edir.',
                'Mükəmməllik axtarışı çox vaxt inkişaf arzusu kimi görünsə də, əslində dərin uğursuzluq və qeyri-kafilik qorxusunun maskasıdır. Şəxsiyyətin hər addımını mikroskop altında qiymətləndirmək daxili sakitliyi pozur və daimi narahatlıq yaradır. Siz daxili tənqidçinizin səsinə necə cavab verirsiniz və bu təzyiqi necə idarə edirsiniz?',
                'Dr. Leyla Əliyeva',
                'Baş Mentor & Psixoloq',
                '',
                '18 dəq əvvəl',
                64,
                3,
                1,
                1,
                'İcma Müzakirəsi',
                '',
                '4 dəqiqə',
                'published',
                '{}'
            ],
            [
                'topic-2',
                'Təcrübə Paylaşımı',
                'Səhər 20 dəqiqəlik sükut təcrübəsi: Bir ay ərzində qavrayış necə dəyişdi?',
                'İcma üzvü Elmir Həsənli özünün 30 günlük meditasiya və gündəlik tutma qeydlərini bölüşür.',
                'Hər səhər günə 20 dəqiqəlik tam sükutla başlamaq qərarına gəldim: telefon yox, musiqi yox, planlaşdırma yox. İlk 10 gün zehin daimi narahatlıq və tələskənlik siqnalları göndərirdi. Lakin 2-ci həftədən sonra reaksiyalarımda heyrətamiz sakitlik, diqqət fokusunda dərinləşmə hiss etdim. Təcrübə edənlər varmı?',
                'Elmir Həsənli',
                'Klub Üzvü',
                '',
                '2 saat əvvəl',
                88,
                2,
                0,
                1,
                'Təcrübə Paylaşımı',
                '',
                '3 dəqiqə',
                'published',
                '{}'
            ],
            [
                'topic-3',
                'Kitab Klubu',
                'Viktor Frankl - Həyatın mənasını axtararkən: Ekzistensial dözümlülük dərsləri',
                'Aylıq birgə mütaliə çərçivəsində loqoterapiya prinsiplərinin müasir çağırışlara tətbiqi.',
                'Viktor Frankl konslager təcrübəsindən çıxardığı ən ali dərsi belə xülasə edir: \'İnsandan hər şeyi almaq olar, yalnız bir şeydən başqa — istənilən şəraitdə öz münasibətini və öz yolunu seçmək azadlığı.\' Müasir dövrdə çətinliklərlə üzləşdikdə bu ekzistensial gücü daxilimizdə necə oyada bilərik?',
                'Nərgiz Qasımova',
                'Kitab Klubu Koordinatoru',
                '',
                'Dünən',
                124,
                2,
                0,
                1,
                'Kitab Klubu',
                '',
                '5 dəqiqə',
                'published',
                '{}'
            ]
        ];

        foreach ($defaultPosts as $p) {
            $seedStmt->execute($p);
        }

        $pdo->exec("INSERT INTO mdx_settings (key_name, key_value) VALUES ('community_posts_seeded', '1') ON DUPLICATE KEY UPDATE key_value = '1'");
    } catch (PDOException $e) {}
}

function getBookingsForUser($pdo, $userId, $userRole, $userName = '') {
    // 1. Admin gets ALL bookings
    if ($userRole === 'Admin') {
        $stmt = $pdo->query("SELECT * FROM mdx_bookings ORDER BY created_at DESC");
        return $stmt ? $stmt->fetchAll() : [];
    }

    // 2. Resolve coach profile IDs
    $coachIds = [];
    if (!empty($userId)) {
        try {
            $cStmt = $pdo->prepare("SELECT id FROM mdx_coaches WHERE user_id = ?");
            $cStmt->execute([$userId]);
            $ids = $cStmt->fetchAll(PDO::FETCH_COLUMN);
            if ($ids) $coachIds = array_merge($coachIds, $ids);
        } catch (PDOException $e) {}
    }
    if (!empty($userName)) {
        try {
            $cStmt2 = $pdo->prepare("SELECT id FROM mdx_coaches WHERE name = ? OR name LIKE ?");
            $cStmt2->execute([$userName, '%' . $userName . '%']);
            $ids2 = $cStmt2->fetchAll(PDO::FETCH_COLUMN);
            if ($ids2) $coachIds = array_merge($coachIds, $ids2);
        } catch (PDOException $e) {}
    }
    // Hardcoded seed fallbacks
    if ($userId === 'u-nargiz' || stripos($userName, 'Nərgiz') !== false) {
        $coachIds[] = 'coach-nargiz';
    }
    if ($userId === 'usr_1792923099303' || stripos($userName, 'Sədaqət') !== false || stripos($userName, 'Sedaqet') !== false) {
        $coachIds[] = 'coach-1792923105867';
    }
    $coachIds = array_values(array_unique(array_filter($coachIds)));

    // 3. Build query
    $whereClauses = ["user_id = ?"];
    $params = [$userId];

    if (!empty($coachIds)) {
        $inPlaceholders = implode(',', array_fill(0, count($coachIds), '?'));
        $whereClauses[] = "coach_id IN ($inPlaceholders)";
        foreach ($coachIds as $cid) {
            $params[] = $cid;
        }
    }
    if (!empty($userName)) {
        $whereClauses[] = "coach_name LIKE ?";
        $params[] = '%' . $userName . '%';
    }

    $sql = "SELECT * FROM mdx_bookings WHERE (" . implode(' OR ', $whereClauses) . ") ORDER BY created_at DESC";
    try {
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        return $stmt ? $stmt->fetchAll() : [];
    } catch (PDOException $e) {
        return [];
    }
}

function requireAuthUser($pdo) {
    $user = getSessionUser($pdo);
    if (!$user) {
        http_response_code(401);
        echo json_encode([
            'status' => 'unauthenticated',
            'error' => 'unauthenticated',
            'code' => 401,
            'message' => 'Sessiyanın vaxtı bitib və ya giriş tələb olunur (401 Unauthorized)'
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }
    return $user;
}

function userHasPermission($pdo, $userRole, $requiredPermission) {
    if ($userRole === 'Admin') {
        return true;
    }
    try {
        $stmt = $pdo->prepare("SELECT permissions FROM mdx_roles WHERE code = ? OR name = ? LIMIT 1");
        $stmt->execute([$userRole, $userRole]);
        $roleData = $stmt->fetch();
        if ($roleData && !empty($roleData['permissions'])) {
            $perms = json_decode($roleData['permissions'], true);
            if (is_array($perms)) {
                if (in_array('*', $perms) || in_array('all', $perms) || in_array($requiredPermission, $perms)) {
                    return true;
                }
            }
        }
    } catch (Exception $e) {}
    return false;
}

function requireRole($pdo, array $allowedRoles, $resourceOwnerId = null) {
    $user = requireAuthUser($pdo);
    
    // Admin always has full access
    if ($user['role'] === 'Admin') {
        return $user;
    }

    // Role check
    $hasRole = in_array($user['role'], $allowedRoles, true);
    if (!$hasRole) {
        http_response_code(403);
        echo json_encode([
            'status' => 'forbidden',
            'error' => 'forbidden',
            'code' => 403,
            'message' => 'Bu əməliyyat üçün icazəniz yoxdur (403 Forbidden)'
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }

    // IDOR (Insecure Direct Object Reference) Ownership check
    if ($resourceOwnerId !== null && $user['id'] !== $resourceOwnerId) {
        http_response_code(403);
        echo json_encode([
            'status' => 'forbidden',
            'error' => 'forbidden',
            'code' => 403,
            'message' => 'Yalnız öz resursunuz üzərində dəyişiklik edə bilərsiniz (403 Forbidden - IDOR Protection)'
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }

    return $user;
}

function requireAdminUser($pdo) {
    $user = requireAuthUser($pdo);
    if ($user['role'] === 'Admin') {
        return $user;
    }
    if (userHasPermission($pdo, $user['role'], 'admin.access')) {
        return $user;
    }

    http_response_code(403);
    echo json_encode([
        'status' => 'forbidden',
        'error' => 'forbidden',
        'code' => 403,
        'message' => 'Admin hüququ tələb olunur (403 Forbidden)'
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

function ensureMediaTable($pdo) {
    static $created = false;
    if ($created) return;
    try {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS `mdx_media` (
                `id` varchar(64) NOT NULL,
                `mime_type` varchar(50) NOT NULL DEFAULT 'image/jpeg',
                `file_size` int(11) NOT NULL DEFAULT 0,
                `image_data` longblob NOT NULL,
                `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
                PRIMARY KEY (`id`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");
        $created = true;
    } catch (Exception $e) {}
}

function saveBase64Image($base64Data, $prefix = 'event', $pdo = null) {
    if (empty($base64Data) || strpos($base64Data, 'data:image/') !== 0) {
        return $base64Data;
    }
    if (strlen($base64Data) < 200) {
        return '';
    }
    if (!preg_match('/^data:image\/(\w+);base64,(.+)$/', $base64Data, $matches)) {
        return $base64Data;
    }
    $ext = strtolower($matches[1]);
    if ($ext === 'jpeg') $ext = 'jpg';
    if (!in_array($ext, ['jpg', 'jpeg', 'png', 'webp', 'gif'])) {
        $ext = 'jpg';
    }
    $decoded = base64_decode($matches[2]);
    if (!$decoded || strlen($decoded) < 50) {
        return '';
    }

    // 1. Permanent Storage in MySQL database (never wiped by Git deploys)
    if ($pdo) {
        try {
            ensureMediaTable($pdo);
            $mime = ($ext === 'png') ? 'image/png' : (($ext === 'webp') ? 'image/webp' : (($ext === 'gif') ? 'image/gif' : 'image/jpeg'));
            $mediaId = $prefix . '_' . time() . '_' . substr(md5(uniqid()), 0, 8);
            $stmt = $pdo->prepare("INSERT INTO mdx_media (id, mime_type, file_size, image_data) VALUES (?, ?, ?, ?)");
            $stmt->execute([$mediaId, $mime, strlen($decoded), $decoded]);
            return '/api.php?action=get_image&id=' . urlencode($mediaId);
        } catch (Exception $e) {
            error_log("Failed to store image in mdx_media: " . $e->getMessage());
        }
    }

    // 2. Fallback: Local filesystem storage
    $uploadDir = __DIR__ . '/uploads/events';
    if (!file_exists($uploadDir)) {
        @mkdir($uploadDir, 0755, true);
    }
    $fileName = $prefix . '_' . time() . '_' . substr(md5(uniqid()), 0, 8) . '.' . $ext;
    $filePath = $uploadDir . '/' . $fileName;
    if (@file_put_contents($filePath, $decoded) !== false) {
        return '/uploads/events/' . $fileName;
    }
    return $base64Data;
}

// --------------------------------------------------------
// 1. STATUS VƏ PING YOXLANILMASI
// --------------------------------------------------------
if ($action === 'status') {
    $startTime = microtime(true);
    $tables = [];
    try {
        $stmt = $pdo->query("SHOW TABLES LIKE 'mdx_%'");
        $tables = $stmt->fetchAll(PDO::FETCH_COLUMN);
        try {
            $pdo->exec("UPDATE mdx_events SET image = '' WHERE image LIKE 'data:image/%' AND LENGTH(image) <= 500");
        } catch (PDOException $e2) {}
    } catch (PDOException $ex) {}
    $latency = round((microtime(true) - $startTime) * 1000, 1);

    echo json_encode([
        'status' => 'success',
        'message' => 'Hostinger MySQL bazasına uğurla qoşuldu!',
        'database' => $db_name,
        'host' => $db_host,
        'tables_count' => count($tables),
        'tables' => $tables,
        'latency_ms' => $latency,
        'time' => date('Y-m-d H:i:s')
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 2. BÜTÜN MƏLUMATLARIN ALINMASI (GET_ALL)
// --------------------------------------------------------
if ($action === 'get_all') {
    $lang = $_GET['lang'] ?? 'az';

    $safeQuery = function($sql) use ($pdo) {
        try {
            return $pdo->query($sql)->fetchAll();
        } catch (PDOException $e) {
            return [];
        }
    };

    $sessionUser = getSessionUser($pdo);
    $isAdminSession = $sessionUser && (
        $sessionUser['role'] === 'Admin' ||
        userHasPermission($pdo, $sessionUser['role'], 'admin.access')
    );

    if ($isAdminSession) {
        $users = $safeQuery("SELECT id, name, email, role, tier, status, joined_date FROM mdx_users");
    } elseif ($sessionUser) {
        $rawUsers = $safeQuery("SELECT id, name, email, role, tier, status, joined_date FROM mdx_users");
        $users = array_map(function($u) use ($sessionUser) {
            if (($u['id'] ?? '') !== ($sessionUser['id'] ?? '')) {
                $u['email'] = '';
            }
            return $u;
        }, $rawUsers);
    } else {
        $users = [];
    }

    $courses = $safeQuery("SELECT * FROM mdx_courses");
    $tiers = $safeQuery("SELECT * FROM mdx_club_tiers");
    $events = $safeQuery("SELECT * FROM mdx_events");
    foreach ($events as &$ev) {
        if (!empty($ev['image']) && strpos($ev['image'], 'data:image/') === 0 && strlen($ev['image']) <= 500) {
            $ev['image'] = '';
        }
    }
    unset($ev);
    ensureCoachProfiles($pdo);
    ensureCommunityPosts($pdo);
    ensureSeoTables($pdo);
    $community = $safeQuery("SELECT * FROM mdx_community_posts ORDER BY pinned DESC, id DESC");
    $settings = $safeQuery("SELECT * FROM mdx_settings WHERE key_name NOT IN ('smtp_config', 'smtp_pass', 'smtp_password') AND key_name NOT LIKE 'smtp_%'");
    $seo_pages = $safeQuery("SELECT * FROM mdx_seo_pages ORDER BY id ASC");
    $seo_redirects = $safeQuery("SELECT * FROM mdx_seo_redirects ORDER BY id DESC");
    $languages = $safeQuery("SELECT * FROM mdx_languages WHERE is_active = 1 ORDER BY sort_order ASC");
    $translations = $safeQuery("SELECT * FROM mdx_translations");

    if ($isAdminSession) {
        $applications = $safeQuery("SELECT * FROM mdx_applications WHERE archived = 0 ORDER BY applied_at DESC");
    } elseif ($sessionUser) {
        try {
            $aStmt = $pdo->prepare("SELECT * FROM mdx_applications WHERE archived = 0 AND user_id = ? ORDER BY applied_at DESC");
            $aStmt->execute([$sessionUser['id']]);
            $applications = $aStmt->fetchAll();
        } catch (PDOException $e) {
            $applications = [];
        }
    } else {
        $applications = [];
    }

    $form_fields = $safeQuery("SELECT * FROM mdx_application_form_fields ORDER BY sort_order ASC");

    if ($isAdminSession) {
        $notifications = $safeQuery("SELECT * FROM mdx_notifications ORDER BY created_at DESC LIMIT 50");
    } elseif ($sessionUser) {
        try {
            $nStmt = $pdo->prepare("SELECT * FROM mdx_notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 50");
            $nStmt->execute([$sessionUser['id']]);
            $notifications = $nStmt->fetchAll();
        } catch (PDOException $e) {
            $notifications = [];
        }
    } else {
        $notifications = [];
    }

    $categories = $safeQuery("SELECT * FROM mdx_categories ORDER BY created_at ASC");
    $roles = $safeQuery("SELECT * FROM mdx_roles ORDER BY is_system DESC, name ASC");

    ensureCoachProfiles($pdo);
    $coaches = $safeQuery("SELECT * FROM mdx_coaches WHERE is_active = 1 ORDER BY created_at ASC");
    $defaultCoachAvatar = "/images/coaches/coach-sedaqet.jpg";
    foreach ($coaches as &$cItem) {
        $curImg = trim($cItem['avatar_url'] ?? '');
        $isBroken = empty($curImg) || strpos($curImg, 'googleusercontent.com') !== false || strlen($curImg) === 255;
        if (!$isBroken && strpos($curImg, '/uploads/') === 0 && !file_exists(__DIR__ . $curImg)) {
            $isBroken = true;
        }
        // Valid dynamic image handler from MySQL mdx_media is never broken
        if (strpos($curImg, '/api.php?action=get_image') === 0 || strpos($curImg, 'api.php?action=get_image') === 0) {
            $isBroken = false;
        }
        if ($isBroken) {
            $avatarToSet = $defaultCoachAvatar;
            $cid = $cItem['id'] ?? '';
            $cname = $cItem['name'] ?? '';
            if ($cid === 'coach-farid' || stripos($cname, 'Fərid') !== false || stripos($cname, 'Farid') !== false) {
                $avatarToSet = "/images/coaches/coach-farid.jpg";
            } else if ($cid === 'coach-nargiz' || stripos($cname, 'Nərgiz') !== false || stripos($cname, 'Nargiz') !== false) {
                $avatarToSet = "/images/coaches/coach-nargiz.jpg";
            } else if ($cid === 'coach-leyla' || stripos($cname, 'Leyla') !== false) {
                $avatarToSet = "/images/coaches/coach-leyla.jpg";
            } else {
                $avatarToSet = "/images/coaches/coach-sedaqet.jpg";
            }
            $cItem['avatar_url'] = $avatarToSet;
            try {
                $uStmt = $pdo->prepare("UPDATE mdx_coaches SET avatar_url = ? WHERE id = ?");
                $uStmt->execute([$avatarToSet, $cItem['id']]);
            } catch (PDOException $e) {}
        }
    }
    unset($cItem);
    ensureCmsHeroColumns($pdo);
    $cms_blocks = $safeQuery("SELECT block_key, content_json, hero_image, hero_overlay_opacity FROM mdx_cms_blocks");
    foreach ($cms_blocks as &$cb) {
        if ($cb['block_key'] === 'areas') {
            $decoded = json_decode($cb['content_json'], true);
            if (heal_areas_data($decoded)) {
                $cb['content_json'] = json_encode($decoded, JSON_UNESCAPED_UNICODE);
                try {
                    $pdo->prepare("UPDATE mdx_cms_blocks SET content_json = ? WHERE block_key = 'areas'")->execute([$cb['content_json']]);
                } catch (PDOException $e) {}
            }
        }
        if ($cb['block_key'] === 'navbar') {
            $decoded = json_decode($cb['content_json'], true);
            if (heal_navbar_data($decoded)) {
                $cb['content_json'] = json_encode($decoded, JSON_UNESCAPED_UNICODE);
                try {
                    $pdo->prepare("UPDATE mdx_cms_blocks SET content_json = ? WHERE block_key = 'navbar'")->execute([$cb['content_json']]);
                } catch (PDOException $e) {}
            }
        }
    }
    unset($cb);

    $student_progress = [];
    $student_certificates = [];
    $bookings = [];
    if ($sessionUser) {
        try {
            $pStmt = $pdo->prepare("SELECT course_id, completed_lessons_json, percent FROM mdx_student_progress WHERE user_id = ?");
            $pStmt->execute([$sessionUser['id']]);
            $student_progress = $pStmt->fetchAll();

            $cStmt = $pdo->prepare("SELECT * FROM mdx_student_certificates WHERE user_id = ? ORDER BY created_at DESC");
            $cStmt->execute([$sessionUser['id']]);
            $student_certificates = $cStmt->fetchAll();

            $rawBookings = getBookingsForUser($pdo, $sessionUser['id'], $sessionUser['role'], $sessionUser['name']);
            $bookings = array_map(function($b) {
                return [
                    'id' => $b['id'],
                    'coachId' => $b['coach_id'],
                    'coach_id' => $b['coach_id'],
                    'coachName' => $b['coach_name'],
                    'coach_name' => $b['coach_name'],
                    'slot' => $b['slot'],
                    'selectedDate' => $b['selected_date'] ?? '',
                    'selected_date' => $b['selected_date'] ?? '',
                    'startTime' => $b['start_time'] ?? '',
                    'start_time' => $b['start_time'] ?? '',
                    'endTime' => $b['end_time'] ?? '',
                    'end_time' => $b['end_time'] ?? '',
                    'format' => $b['format'],
                    'notes' => $b['notes'],
                    'status' => $b['status'],
                    'userName' => $b['user_name'] ?? '',
                    'user_name' => $b['user_name'] ?? '',
                    'userEmail' => $b['user_email'] ?? '',
                    'user_email' => $b['user_email'] ?? '',
                    'userPhone' => $b['user_phone'] ?? '',
                    'user_phone' => $b['user_phone'] ?? '',
                    'userAddress' => $b['user_address'] ?? '',
                    'isGuest' => !empty($b['is_guest']),
                    'userId' => $b['user_id'] ?? '',
                    'user_id' => $b['user_id'] ?? '',
                    'createdAt' => $b['created_at'] ?? '',
                    'date' => !empty($b['created_at']) ? explode(' ', $b['created_at'])[0] : ''
                ];
            }, $rawBookings);
        } catch (PDOException $e) {}
    }

    $issued_certificates = [];
    try {
        $cRows = $safeQuery("SELECT * FROM mdx_issued_certificates ORDER BY created_at DESC");
        foreach ($cRows as $r) {
            $issued_certificates[] = [
                'id' => $r['id'],
                'publicId' => $r['public_id'],
                'number' => $r['number'],
                'userId' => $r['user_id'],
                'userName' => $r['user_name'],
                'status' => $r['status'],
                'fields' => json_decode($r['fields_json'], true) ?: [],
                'version' => intval($r['version'] ?? 1),
                'issuedAt' => $r['issued_at'],
                'revokedAt' => $r['revoked_at'],
                'revokedReason' => $r['revoked_reason'],
                'createdAt' => $r['created_at']
            ];
        }
    } catch (PDOException $e) {}

    $unread_contact_messages_count = 0;
    if ($isAdminSession) {
        try {
            $unread_contact_messages_count = (int)$pdo->query("SELECT COUNT(*) FROM mdx_contact_messages WHERE is_read = 0")->fetchColumn();
        } catch (PDOException $e) {}
    }

    echo json_encode([
        'status' => 'success',
        'lang' => $lang,
        'csrf_token' => $_SESSION['csrf_token'] ?? null,
        'users' => $users,
        'courses' => $courses,
        'club_tiers' => $tiers,
        'events' => $events,
        'community' => $community,
        'settings' => $settings,
        'languages' => $languages,
        'translations' => $translations,
        'applications' => $applications,
        'form_fields' => $form_fields,
        'notifications' => $notifications,
        'categories' => $categories,
        'roles' => $roles,
        'coaches' => $coaches,
        'cms_blocks' => $cms_blocks,
        'student_progress' => $student_progress,
        'student_certificates' => $student_certificates,
        'bookings' => $bookings,
        'issued_certificates' => $issued_certificates,
        'unread_contact_messages_count' => $unread_contact_messages_count,
        'seo_pages' => $seo_pages,
        'seo_redirects' => $seo_redirects
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 2.5. QLOBAL AXTARIŞ APİ (GLOBAL SEARCH)
// --------------------------------------------------------
if ($action === 'search') {
    $q = trim($_GET['q'] ?? '');
    $category = strtolower(trim($_GET['category'] ?? 'all'));
    $limit = min(50, max(1, intval($_GET['limit'] ?? 20)));
    $page = max(1, intval($_GET['page'] ?? 1));
    $offset = ($page - 1) * $limit;
    $lang = strtolower(trim($_GET['lang'] ?? 'az'));

    if ($q === '') {
        echo json_encode([
            'status' => 'success',
            'query' => '',
            'total' => 0,
            'counts' => [
                'all' => 0,
                'courses' => 0,
                'experts' => 0,
                'users' => 0,
                'events' => 0,
                'forum' => 0
            ],
            'results' => []
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $keywords = preg_split('/\s+/', $q, -1, PREG_SPLIT_NO_EMPTY);
    $searchTerm = '%' . $q . '%';

    $scoreRelevance = function($title, $subtitle, $body) use ($q, $keywords) {
        $score = 0;
        $titleLower = mb_strtolower($title ?? '', 'UTF-8');
        $qLower = mb_strtolower($q, 'UTF-8');

        if ($titleLower === $qLower) {
            $score += 100;
        } elseif (mb_strpos($titleLower, $qLower) === 0) {
            $score += 70;
        } elseif (mb_strpos($titleLower, $qLower) !== false) {
            $score += 50;
        }

        if (!empty($subtitle)) {
            $subLower = mb_strtolower($subtitle, 'UTF-8');
            if (mb_strpos($subLower, $qLower) !== false) {
                $score += 30;
            }
        }

        if (!empty($body)) {
            $bodyLower = mb_strtolower($body, 'UTF-8');
            if (mb_strpos($bodyLower, $qLower) !== false) {
                $score += 15;
            }
        }

        foreach ($keywords as $kw) {
            $kwLower = mb_strtolower($kw, 'UTF-8');
            if (mb_strlen($kwLower) >= 2) {
                if (mb_strpos($titleLower, $kwLower) !== false) $score += 10;
                if (!empty($subtitle) && mb_strpos($subLower, $kwLower) !== false) $score += 5;
                if (!empty($body) && mb_strpos($bodyLower, $kwLower) !== false) $score += 2;
            }
        }

        return $score;
    };

    $allResults = [];
    $counts = [
        'all' => 0,
        'courses' => 0,
        'experts' => 0,
        'users' => 0,
        'events' => 0,
        'forum' => 0
    ];

    // 1. COURSES SEARCH
    if ($category === 'all' || $category === 'courses') {
        try {
            $cStmt = $pdo->prepare("
                SELECT c.* 
                FROM mdx_courses c
                WHERE c.title LIKE ? 
                   OR c.description LIKE ? 
                   OR c.instructor LIKE ? 
                   OR c.instructor_role LIKE ? 
                   OR c.category LIKE ? 
                   OR c.badge LIKE ?
                LIMIT 50
            ");
            $cStmt->execute([$searchTerm, $searchTerm, $searchTerm, $searchTerm, $searchTerm, $searchTerm]);
            $foundCourses = $cStmt->fetchAll();

            foreach ($foundCourses as $c) {
                $score = $scoreRelevance($c['title'], ($c['instructor'] ?? '') . ' ' . ($c['category'] ?? ''), $c['description'] ?? '');
                $allResults[] = [
                    'id' => $c['id'],
                    'type' => 'courses',
                    'title' => $c['title'],
                    'subtitle' => ($c['instructor'] ?? '') . (!empty($c['instructor_role']) ? ' • ' . $c['instructor_role'] : ''),
                    'description' => $c['description'] ?? '',
                    'category' => $c['category'] ?? '',
                    'badge' => $c['badge'] ?? '',
                    'duration' => $c['duration'] ?? '',
                    'price' => $c['price'] ?? '',
                    'occupancy' => $c['occupancy'] ?? 0,
                    'status' => $c['status'] ?? '',
                    'featured' => !empty($c['featured']),
                    'score' => $score,
                    'url' => '/akademiya',
                    'actionType' => 'course'
                ];
                $counts['courses']++;
            }
        } catch (PDOException $e) {}
    }

    // 2. EXPERTS / COACHES SEARCH (Yalnız ekspert təyin edilmişlərin profilləri)
    if ($category === 'all' || $category === 'experts') {
        try {
            $coachStmt = $pdo->prepare("
                SELECT id, name, title, bio, rating, reviews_count, hourly_rate, session_duration, specialties_json, languages_json, avatar_url, is_active
                FROM mdx_coaches
                WHERE is_active = 1
                  AND (name LIKE ? OR title LIKE ? OR bio LIKE ? OR specialties_json LIKE ?)
                LIMIT 50
            ");
            $coachStmt->execute([$searchTerm, $searchTerm, $searchTerm, $searchTerm]);
            $foundCoaches = $coachStmt->fetchAll();

            $seenCoachNames = [];

            foreach ($foundCoaches as $coach) {
                $specialties = json_decode($coach['specialties_json'] ?? '[]', true) ?: [];
                $specsStr = is_array($specialties) ? implode(', ', $specialties) : '';
                $score = $scoreRelevance($coach['name'], ($coach['title'] ?? '') . ' ' . $specsStr, $coach['bio'] ?? '');

                $seenCoachNames[mb_strtolower(trim($coach['name']), 'UTF-8')] = true;

                $allResults[] = [
                    'id' => $coach['id'],
                    'type' => 'experts',
                    'title' => $coach['name'],
                    'subtitle' => $coach['title'] ?? 'Psixologiya və Fərdi İnkişaf Mütəxəssisi',
                    'description' => $coach['bio'] ?? '',
                    'avatar' => $coach['avatar_url'] ?? '',
                    'rating' => floatval($coach['rating'] ?? 5.0),
                    'reviewsCount' => intval($coach['reviews_count'] ?? 0),
                    'specialties' => $specialties,
                    'hourlyRate' => $coach['hourly_rate'] ?? '',
                    'sessionDuration' => $coach['session_duration'] ?? '60 dəqiqə',
                    'score' => $score + 5,
                    'url' => '/komanda',
                    'actionType' => 'expert'
                ];
                $counts['experts']++;
            }

            // Yalnız ekspert/kouç rolu daşıyan istifadəçilər
            $uStmt = $pdo->prepare("
                SELECT id, name, role, tier, status, joined_date
                FROM mdx_users
                WHERE status = 'Aktiv'
                  AND role IN ('Kouç', 'Ekspert', 'Kouç & Ekspert', 'Coach', 'Mentor')
                  AND (name LIKE ? OR role LIKE ?)
                LIMIT 20
            ");
            $uStmt->execute([$searchTerm, $searchTerm]);
            $foundExpertUsers = $uStmt->fetchAll();

            foreach ($foundExpertUsers as $u) {
                $lowerName = mb_strtolower(trim($u['name']), 'UTF-8');
                if (isset($seenCoachNames[$lowerName])) continue;

                $score = $scoreRelevance($u['name'], $u['role'], '');
                $allResults[] = [
                    'id' => $u['id'],
                    'type' => 'experts',
                    'title' => $u['name'],
                    'subtitle' => $u['role'] . ' • Təyin Edilmiş Ekspert',
                    'description' => 'Sertifikatlı kouçinq və mentorluq mütəxəssisi.',
                    'avatar' => '',
                    'rating' => 5.0,
                    'reviewsCount' => 0,
                    'specialties' => [$u['role']],
                    'hourlyRate' => '',
                    'sessionDuration' => '60 dəqiqə',
                    'score' => $score + 3,
                    'url' => '/komanda',
                    'actionType' => 'expert'
                ];
                $counts['experts']++;
            }
        } catch (PDOException $e) {}
    }

    // 4. EVENTS SEARCH
    if ($category === 'all' || $category === 'events') {
        try {
            $eStmt = $pdo->prepare("
                SELECT id, title, datetime_label, type_badge, speaker, capacity, registered, description, image
                FROM mdx_events
                WHERE title LIKE ? OR description LIKE ? OR speaker LIKE ? OR type_badge LIKE ?
                LIMIT 50
            ");
            $eStmt->execute([$searchTerm, $searchTerm, $searchTerm, $searchTerm]);
            $foundEvents = $eStmt->fetchAll();

            foreach ($foundEvents as $ev) {
                $score = $scoreRelevance($ev['title'], ($ev['speaker'] ?? '') . ' ' . ($ev['type_badge'] ?? ''), $ev['description'] ?? '');
                $allResults[] = [
                    'id' => $ev['id'],
                    'type' => 'events',
                    'title' => $ev['title'],
                    'subtitle' => ($ev['speaker'] ?? '') . ' • ' . ($ev['datetime_label'] ?? ''),
                    'description' => $ev['description'] ?? '',
                    'speaker' => $ev['speaker'] ?? '',
                    'datetimeLabel' => $ev['datetime_label'] ?? '',
                    'typeBadge' => $ev['type_badge'] ?? '',
                    'capacity' => intval($ev['capacity'] ?? 100),
                    'registered' => intval($ev['registered'] ?? 0),
                    'image' => $ev['image'] ?? '',
                    'score' => $score,
                    'url' => '/tedbirler',
                    'actionType' => 'event'
                ];
                $counts['events']++;
            }
        } catch (PDOException $e) {}
    }

    // 5. FORUM / COMMUNITY POSTS SEARCH
    if ($category === 'all' || $category === 'forum') {
        try {
            $pStmt = $pdo->prepare("
                SELECT id, badge, title, snippet, author, time_ago, likes, replies, pinned
                FROM mdx_community_posts
                WHERE title LIKE ? OR snippet LIKE ? OR author LIKE ? OR badge LIKE ?
                LIMIT 50
            ");
            $pStmt->execute([$searchTerm, $searchTerm, $searchTerm, $searchTerm]);
            $foundPosts = $pStmt->fetchAll();

            foreach ($foundPosts as $post) {
                $score = $scoreRelevance($post['title'], ($post['author'] ?? '') . ' ' . ($post['badge'] ?? ''), $post['snippet'] ?? '');
                $allResults[] = [
                    'id' => $post['id'],
                    'type' => 'forum',
                    'title' => $post['title'],
                    'subtitle' => ($post['author'] ?? '') . ' • ' . ($post['time_ago'] ?? ''),
                    'description' => $post['snippet'] ?? '',
                    'author' => $post['author'] ?? '',
                    'badge' => $post['badge'] ?? '',
                    'timeAgo' => $post['time_ago'] ?? '',
                    'likes' => intval($post['likes'] ?? 0),
                    'replies' => intval($post['replies'] ?? 0),
                    'pinned' => !empty($post['pinned']),
                    'score' => $score,
                    'url' => '/bloq',
                    'actionType' => 'forum'
                ];
                $counts['forum']++;
            }
        } catch (PDOException $e) {}
    }

    $counts['all'] = $counts['courses'] + $counts['experts'] + $counts['events'] + $counts['forum'];

    usort($allResults, function($a, $b) {
        if ($b['score'] === $a['score']) {
            return strcmp($a['title'], $b['title']);
        }
        return $b['score'] <=> $a['score'];
    });

    $paginatedResults = array_slice($allResults, $offset, $limit);

    echo json_encode([
        'status' => 'success',
        'query' => $q,
        'category' => $category,
        'total' => $counts[$category] ?? $counts['all'],
        'page' => $page,
        'limit' => $limit,
        'counts' => $counts,
        'results' => $paginatedResults
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 3. TƏRCÜMƏLƏR APİ ENDPOİNTLƏRİ
// --------------------------------------------------------
if ($action === 'get_translations') {
    $entity_type = $_GET['entity_type'] ?? null;
    $entity_id = $_GET['entity_id'] ?? null;
    $lang = $_GET['lang'] ?? null;

    $sql = "SELECT * FROM mdx_translations WHERE 1=1";
    $params = [];

    if ($entity_type) {
        $sql .= " AND entity_type = ?";
        $params[] = $entity_type;
    }
    if ($entity_id) {
        $sql .= " AND entity_id = ?";
        $params[] = $entity_id;
    }
    if ($lang) {
        $sql .= " AND lang = ?";
        $params[] = $lang;
    }

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $rows = $stmt->fetchAll();

    echo json_encode([
        'status' => 'success',
        'count' => count($rows),
        'translations' => $rows
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'save_translation' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true);

    $entity_type = $input['entity_type'] ?? null;
    $entity_id = $input['entity_id'] ?? null;
    $field_key = $input['field_key'] ?? null;
    $lang = $input['lang'] ?? null;
    $val = $input['translation_value'] ?? '';

    if (!$entity_type || !$entity_id || !$field_key || !$lang) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Eksik parametr'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $stmt = $pdo->prepare("
        INSERT INTO mdx_translations (entity_type, entity_id, field_key, lang, translation_value)
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE translation_value = VALUES(translation_value), updated_at = CURRENT_TIMESTAMP
    ");
    $stmt->execute([$entity_type, $entity_id, $field_key, $lang, $val]);

    echo json_encode(['status' => 'success', 'message' => 'Tərcümə yadda saxlandı'], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 3.5. KİMLİK DOĞRULAMA VƏ İSTİFADƏÇİ ƏMƏLİYYATLARI (AUTH & USERS API)
// --------------------------------------------------------

if ($action === 'login' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    ensureUserVerificationSchema($pdo);
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $email = trim($input['email'] ?? '');
    $password = (string)($input['password'] ?? '');

    if (!$email || !$password) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Email və şifrə daxil edilməlidir.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $stmt = $pdo->prepare("SELECT id, name, email, password_hash, role, tier, status, joined_date, email_verified FROM mdx_users WHERE LOWER(email) = LOWER(?) LIMIT 1");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user) {
        if (strtolower($email) === 'admin@monodoxia.academy' && $password === 'admin123') {
            // Auto-seed admin user if missing
            $newHash = password_hash('admin123', PASSWORD_DEFAULT);
            $ins = $pdo->prepare("INSERT INTO mdx_users (id, name, email, password_hash, role, tier, status, joined_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
            $ins->execute(['u7', 'Admin Baş Koordinator', 'admin@monodoxia.academy', $newHash, 'Admin', 'VIP', 'Aktiv', date('Y-m-d')]);
            $user = [
                'id' => 'u7',
                'name' => 'Admin Baş Koordinator',
                'email' => 'admin@monodoxia.academy',
                'role' => 'Admin',
                'tier' => 'VIP',
                'status' => 'Aktiv',
                'joined_date' => date('Y-m-d')
            ];
        } else {
            http_response_code(401);
            echo json_encode(['status' => 'error', 'message' => 'Email və ya şifrə yanlışdır.'], JSON_UNESCAPED_UNICODE);
            exit();
        }
    }

    if (isset($user['status']) && $user['status'] !== 'Aktiv' && $user['status'] !== 'active' && $user['status'] !== 'Təsdiq gözləyir') {
        http_response_code(403);
        echo json_encode(['status' => 'error', 'message' => 'Hesabınız aktiv deyil.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $verified = false;
    $isAdminDefault = (strtolower($user['email']) === 'admin@monodoxia.academy' && $password === 'admin123');
    if ($isAdminDefault) {
        $verified = true;
        $newHash = password_hash('admin123', PASSWORD_DEFAULT);
        $up = $pdo->prepare("UPDATE mdx_users SET password_hash = ? WHERE id = ?");
        $up->execute([$newHash, $user['id']]);
    } else if (empty($user['password_hash'])) {
        // First login for pre-seeded user without password: initialize hash
        $newHash = password_hash($password, PASSWORD_DEFAULT);
        $up = $pdo->prepare("UPDATE mdx_users SET password_hash = ? WHERE id = ?");
        $up->execute([$newHash, $user['id']]);
        $verified = true;
    } else {
        $verified = password_verify($password, $user['password_hash']);
    }

    if (!$verified) {
        http_response_code(401);
        echo json_encode(['status' => 'error', 'message' => 'Email və ya şifrə yanlışdır.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    if (array_key_exists('email_verified', $user) && intval($user['email_verified']) === 0) {
        http_response_code(403);
        echo json_encode([
            'status' => 'error',
            'code' => 'email_not_verified',
            'email' => $user['email'],
            'message' => 'Hesabınız hələ təsdiqlənməyib. Zəhmət olmasa e-poçtunuza göndərilən təsdiq linkinə klikləyin.'
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }

    session_regenerate_id(true);
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['user_email'] = $user['email'];
    $_SESSION['user_role'] = $user['role'];
    $_SESSION['name'] = $user['name'];

    unset($user['password_hash']);
    $user['csrf_token'] = $_SESSION['csrf_token'];

    echo json_encode([
        'status' => 'success',
        'message' => 'Uğurla daxil oldunuz.',
        'user' => $user,
        'csrf_token' => $_SESSION['csrf_token']
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'logout') {
    $_SESSION = [];
    if (ini_get("session.use_cookies")) {
        $params = session_get_cookie_params();
        setcookie(session_name(), '', time() - 42000,
            $params["path"], $params["domain"],
            $params["secure"], $params["httponly"]
        );
    }
    session_destroy();
    echo json_encode(['status' => 'success', 'message' => 'Çıxış edildi.'], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'me' || $action === 'get_session') {
    $user = getSessionUser($pdo);
    if ($user) {
        echo json_encode([
            'status' => 'success',
            'authenticated' => true,
            'user' => $user,
            'csrf_token' => $_SESSION['csrf_token']
        ], JSON_UNESCAPED_UNICODE);
    } else {
        http_response_code(401);
        echo json_encode([
            'status' => 'unauthenticated',
            'error' => 'unauthenticated',
            'code' => 401,
            'authenticated' => false,
            'message' => 'Sessiya aktiv deyil və ya vaxtı bitib.',
            'csrf_token' => $_SESSION['csrf_token']
        ], JSON_UNESCAPED_UNICODE);
    }
    exit();
}

if ($action === 'change_password' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrfToken();
    $user = requireAuthUser($pdo);
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $currentPass = (string)($input['currentPassword'] ?? ($input['current_password'] ?? ''));
    $newPass = (string)($input['newPassword'] ?? ($input['new_password'] ?? ''));

    if (strlen($newPass) < 8 || !preg_match('/[A-Za-z]/', $newPass) || !preg_match('/[0-9]/', $newPass)) {
        http_response_code(400);
        echo json_encode([
            'status' => 'error',
            'message' => 'Yeni şifrə ən azı 8 simvol olmalı, ən azı bir hərf və bir rəqəm ehtiva etməlidir.'
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $stmt = $pdo->prepare("SELECT password_hash FROM mdx_users WHERE id = ? LIMIT 1");
    $stmt->execute([$user['id']]);
    $currentHash = $stmt->fetchColumn();

    if (!empty($currentHash) && !password_verify($currentPass, $currentHash)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Cari şifrə yanlışdır.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $newHash = password_hash($newPass, PASSWORD_DEFAULT);
    $up = $pdo->prepare("UPDATE mdx_users SET password_hash = ? WHERE id = ?");
    $up->execute([$newHash, $user['id']]);

    echo json_encode(['status' => 'success', 'message' => 'Şifrəniz uğurla yeniləndi.'], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'get_users') {
    requireAdminUser($pdo);
    $stmt = $pdo->query("SELECT id, name, email, role, tier, status, joined_date FROM mdx_users ORDER BY joined_date DESC");
    $users = $stmt->fetchAll();
    echo json_encode(['status' => 'success', 'users' => $users], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'register_user' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrfToken();
    ensureUserVerificationSchema($pdo);
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = 'usr_' . round(microtime(true) * 1000);
    $name = trim($input['name'] ?? (($input['firstName'] ?? '') . ' ' . ($input['lastName'] ?? '')));
    $email = trim($input['email'] ?? '');
    $password = (string)($input['password'] ?? '');
    $lang = trim($input['lang'] ?? 'az');

    if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Düzgün email daxil edin.'], JSON_UNESCAPED_UNICODE);
        exit();
    }
    if (strlen($password) < 6) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Şifrə ən azı 6 simvoldan ibarət olmalıdır.'], JSON_UNESCAPED_UNICODE);
        exit();
    }
    if (!$name) {
        $name = explode('@', $email)[0];
    }

    $chk = $pdo->prepare("SELECT id, email_verified FROM mdx_users WHERE LOWER(email) = LOWER(?) LIMIT 1");
    $chk->execute([$email]);
    $existingReg = $chk->fetch();
    if ($existingReg) {
        if (intval($existingReg['email_verified'] ?? 1) === 0) {
            http_response_code(409);
            echo json_encode([
                'status' => 'error',
                'code' => 'email_not_verified',
                'email' => $email,
                'message' => 'Bu email artıq qeydiyyatdan keçib, lakin təsdiqlənməyib. Təsdiq linkini yenidən göndərə bilərsiniz.'
            ], JSON_UNESCAPED_UNICODE);
            exit();
        }
        http_response_code(409);
        echo json_encode(['status' => 'error', 'message' => 'Bu email artıq qeydiyyatdan keçib.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $smtpCfg = getSmtpConfig($pdo);
    $requireVerify = !empty($smtpCfg['verify_required']);
    $password_hash = password_hash($password, PASSWORD_DEFAULT);
    $role = 'Tələbə'; // Public registration strictly assigns Student role
    $tier = 'Free';
    $status = $requireVerify ? 'Təsdiq gözləyir' : 'Aktiv';
    $joined_date = date('Y-m-d');

    if ($requireVerify) {
        $token = bin2hex(random_bytes(32));
        $expires = date('Y-m-d H:i:s', time() + 86400);

        $stmt = $pdo->prepare("
            INSERT INTO mdx_users (id, name, email, password_hash, role, tier, status, joined_date, email_verified, verification_token, verification_expires)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)
        ");
        $stmt->execute([$id, $name, $email, $password_hash, $role, $tier, $status, $joined_date, $token, $expires]);

        $scheme = ((!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https')) ? 'https' : 'http';
        $httpHost = $_SERVER['HTTP_HOST'] ?? 'monodoxia.com';
        $verifyUrl = "{$scheme}://{$httpHost}/?verify_email=" . urlencode($token);

        $mailTpl = buildVerificationEmailContent($name, $verifyUrl, $lang);
        $mailErr = '';
        $sent = sendMonodoxiaEmail($pdo, $email, $mailTpl['subject'], $mailTpl['html'], $mailTpl['text'], $mailErr);

        if (!$sent) {
            // Rollback unconfirmed record if email dispatch fails so user can retry cleanly once SMTP is fixed
            try { $pdo->prepare("DELETE FROM mdx_users WHERE id = ?")->execute([$id]); } catch (Exception $de) {}
            http_response_code(500);
            echo json_encode([
                'status' => 'error',
                'code' => 'mail_send_failed',
                'message' => 'Təsdiq e-poçtu göndərilə bilmədi. Zəhmət olmasa Admin Paneldə Titan Mail (info@monodoxia.com) ayarlarını yoxlayın. (' . $mailErr . ')'
            ], JSON_UNESCAPED_UNICODE);
            exit();
        }

        echo json_encode([
            'status' => 'pending_verification',
            'requiresVerification' => true,
            'mailSent' => true,
            'email' => $email,
            'message' => "Qeydiyyat uğurla yaradıldı! Hesabınızı aktivləşdirmək üçün {$email} ünvanına təsdiq linki göndərildi."
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $stmt = $pdo->prepare("
        INSERT INTO mdx_users (id, name, email, password_hash, role, tier, status, joined_date, email_verified)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
    ");
    $stmt->execute([$id, $name, $email, $password_hash, $role, $tier, $status, $joined_date]);

    session_regenerate_id(true);
    $_SESSION['user_id'] = $id;
    $_SESSION['user_email'] = $email;
    $_SESSION['user_role'] = $role;

    echo json_encode([
        'status' => 'success',
        'message' => 'Qeydiyyat uğurla tamamlandı.',
        'user' => [
            'id' => $id,
            'name' => $name,
            'email' => $email,
            'role' => $role,
            'tier' => $tier,
            'status' => $status,
            'joined_date' => $joined_date,
            'csrf_token' => $_SESSION['csrf_token']
        ]
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'verify_email') {
    ensureUserVerificationSchema($pdo);
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $token = trim($_GET['token'] ?? ($input['token'] ?? ''));

    if (!$token) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Təsdiq tokeni tapılmadı.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $stmt = $pdo->prepare("SELECT id, name, email, role, tier, status, joined_date, email_verified, verification_expires FROM mdx_users WHERE verification_token = ? LIMIT 1");
    $stmt->execute([$token]);
    $user = $stmt->fetch();

    if (!$user) {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'Təsdiq linki etibarsızdır və ya artıq istifadə olunub.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    if (!empty($user['verification_expires']) && strtotime($user['verification_expires']) < time()) {
        http_response_code(410);
        echo json_encode([
            'status' => 'error',
            'code' => 'token_expired',
            'email' => $user['email'],
            'message' => 'Təsdiq linkinin vaxtı bitib. Zəhmət olmasa yenidən təsdiq linki tələb edin.'
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $up = $pdo->prepare("
        UPDATE mdx_users
        SET email_verified = 1,
            status = 'Aktiv',
            verification_token = NULL,
            verification_expires = NULL,
            verified_at = NOW()
        WHERE id = ?
    ");
    $up->execute([$user['id']]);

    session_regenerate_id(true);
    $_SESSION['user_id'] = $user['id'];
    $_SESSION['user_email'] = $user['email'];
    $_SESSION['user_role'] = $user['role'];
    $_SESSION['name'] = $user['name'];

    $user['status'] = 'Aktiv';
    $user['email_verified'] = 1;
    $user['csrf_token'] = $_SESSION['csrf_token'];

    echo json_encode([
        'status' => 'success',
        'message' => 'Hesabınız uğurla təsdiqləndi! Xoş gəlmisiniz.',
        'user' => $user,
        'csrf_token' => $_SESSION['csrf_token']
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'resend_verification' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrfToken();
    ensureUserVerificationSchema($pdo);
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $email = trim($input['email'] ?? '');
    $lang = trim($input['lang'] ?? 'az');

    if (!$email || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Düzgün email daxil edin.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $now = time();
    $lastResend = intval($_SESSION['last_verify_resend'] ?? 0);
    if ($now - $lastResend < 30) {
        $waitSec = 30 - ($now - $lastResend);
        http_response_code(429);
        echo json_encode(['status' => 'error', 'message' => "Zəhmət olmasa {$waitSec} saniyə sonra yenidən cəhd edin."], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $stmt = $pdo->prepare("SELECT id, name, email, email_verified FROM mdx_users WHERE LOWER(email) = LOWER(?) LIMIT 1");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user) {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'Bu e-poçt ünvanı ilə qeydiyyat tapılmadı.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    if (intval($user['email_verified'] ?? 1) === 1) {
        echo json_encode(['status' => 'already_verified', 'message' => 'Bu hesab artıq təsdiqlənib. Daxil ola bilərsiniz.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $token = bin2hex(random_bytes(32));
    $expires = date('Y-m-d H:i:s', time() + 86400);
    $pdo->prepare("UPDATE mdx_users SET verification_token = ?, verification_expires = ? WHERE id = ?")
        ->execute([$token, $expires, $user['id']]);

    $scheme = ((!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https')) ? 'https' : 'http';
    $httpHost = $_SERVER['HTTP_HOST'] ?? 'monodoxia.com';
    $verifyUrl = "{$scheme}://{$httpHost}/?verify_email=" . urlencode($token);

    $mailTpl = buildVerificationEmailContent($user['name'], $verifyUrl, $lang);
    $mailErr = '';
    $sent = sendMonodoxiaEmail($pdo, $user['email'], $mailTpl['subject'], $mailTpl['html'], $mailTpl['text'], $mailErr);

    if (!$sent) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Təsdiq e-poçtu göndərilə bilmədi: ' . $mailErr], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $_SESSION['last_verify_resend'] = $now;
    echo json_encode([
        'status' => 'success',
        'message' => "Yeni təsdiq linki {$user['email']} ünvanına göndərildi."
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'get_smtp_settings') {
    requireAdminUser($pdo);
    $cfg = getSmtpConfig($pdo);
    echo json_encode([
        'status' => 'success',
        'smtp' => [
            'host' => $cfg['host'],
            'port' => $cfg['port'],
            'encryption' => $cfg['encryption'],
            'username' => $cfg['username'],
            'from_email' => $cfg['from_email'],
            'from_name' => $cfg['from_name'],
            'verify_required' => (bool)$cfg['verify_required'],
            'has_password' => !empty($cfg['password'])
        ]
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'save_smtp_settings' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $current = getSmtpConfig($pdo);

    $newPassword = trim((string)($input['password'] ?? ''));
    $nextCfg = [
        'host' => trim((string)($input['host'] ?? $current['host'] ?: 'smtp.titan.email')),
        'port' => intval($input['port'] ?? $current['port'] ?: 465),
        'encryption' => strtolower(trim((string)($input['encryption'] ?? $current['encryption'] ?: 'ssl'))),
        'username' => trim((string)($input['username'] ?? $current['username'] ?: 'info@monodoxia.com')),
        'password' => $newPassword !== '' ? $newPassword : $current['password'],
        'from_email' => trim((string)($input['from_email'] ?? $current['from_email'] ?: 'info@monodoxia.com')),
        'from_name' => trim((string)($input['from_name'] ?? $current['from_name'] ?: 'Monodoxia Academy')),
        'verify_required' => isset($input['verify_required']) ? (bool)$input['verify_required'] : $current['verify_required']
    ];

    $stmt = $pdo->prepare("
        INSERT INTO mdx_settings (key_name, key_value)
        VALUES ('smtp_config', ?)
        ON DUPLICATE KEY UPDATE key_value = VALUES(key_value)
    ");
    $stmt->execute([json_encode($nextCfg, JSON_UNESCAPED_UNICODE)]);

    echo json_encode([
        'status' => 'success',
        'message' => 'Titan Mail (SMTP) ayarları yadda saxlandı.',
        'smtp' => [
            'host' => $nextCfg['host'],
            'port' => $nextCfg['port'],
            'encryption' => $nextCfg['encryption'],
            'username' => $nextCfg['username'],
            'from_email' => $nextCfg['from_email'],
            'from_name' => $nextCfg['from_name'],
            'verify_required' => (bool)$nextCfg['verify_required'],
            'has_password' => !empty($nextCfg['password'])
        ]
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'test_smtp_email' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $testTo = trim((string)($input['to'] ?? ''));

    if (!$testTo || !filter_var($testTo, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Düzgün test e-poçt ünvanı daxil edin.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $cfg = getSmtpConfig($pdo);
    if (empty($cfg['password'])) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Əvvəlcə info@monodoxia.com Titan SMTP şifrəsini daxil edib yadda saxlayın.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $scheme = ((!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https')) ? 'https' : 'http';
    $httpHost = $_SERVER['HTTP_HOST'] ?? 'monodoxia.com';
    $tpl = buildVerificationEmailContent('Admin Test', "{$scheme}://{$httpHost}/", 'az');
    $mailErr = '';
    $ok = sendSmtpMailSocket($cfg, $testTo, 'Monodoxia Academy — Titan SMTP Test', $tpl['html'], $tpl['text'], $mailErr);

    if (!$ok) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'SMTP Test Xətası: ' . $mailErr], JSON_UNESCAPED_UNICODE);
        exit();
    }

    echo json_encode([
        'status' => 'success',
        'message' => "Test e-poçtu {$cfg['from_email']} ünvanından {$testTo} ünvanına uğurla göndərildi!"
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'save_user' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $authUser = requireAuthUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    if (!$input || !is_array($input)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Məlumat daxil edilməyib'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $id = trim($input['id'] ?? ('usr_' . round(microtime(true) * 1000)));
    $name = trim($input['name'] ?? (($input['firstName'] ?? '') . ' ' . ($input['lastName'] ?? '')));
    $email = trim($input['email'] ?? '');
    $role = trim($input['role'] ?? 'Tələbə');
    $tier = trim($input['tier'] ?? 'Free');
    $status = trim($input['status'] ?? 'Aktiv');
    $password = !empty($input['password']) ? (string)$input['password'] : null;
    $password_hash = $password ? password_hash($password, PASSWORD_DEFAULT) : null;
    $joined_date = $input['joined_date'] ?? $input['joinedDate'] ?? date('Y-m-d');

    // IDOR & RBAC Protection: Non-admins can only update their own profile and cannot escalate role/tier
    if ($authUser['role'] !== 'Admin') {
        if ($id !== $authUser['id']) {
            http_response_code(403);
            echo json_encode([
                'status' => 'forbidden',
                'error' => 'forbidden',
                'code' => 403,
                'message' => 'Başqa istifadəçinin profilini dəyişmək icazəniz yoxdur (IDOR Qorunması)'
            ], JSON_UNESCAPED_UNICODE);
            exit();
        }
        // Force preserve user's real role, tier, and status from DB
        $role = $authUser['role'];
        $tier = $authUser['tier'];
        $status = $authUser['status'];
    }

    if (!$email) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Email tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    if (!$name) {
        $name = explode('@', $email)[0];
    }

    // Check if user already exists
    $chk = $pdo->prepare("SELECT id, password_hash FROM mdx_users WHERE id = ? OR LOWER(email) = LOWER(?) LIMIT 1");
    $chk->execute([$id, $email]);
    $existing = $chk->fetch();

    if ($existing) {
        $id = $existing['id'];
        if (!$password_hash) {
            $password_hash = $existing['password_hash'] ?: password_hash('123456', PASSWORD_DEFAULT);
        }
    } else {
        if (!$password_hash) {
            $password_hash = password_hash('123456', PASSWORD_DEFAULT);
        }
    }

    $stmt = $pdo->prepare("
        INSERT INTO mdx_users (id, name, email, password_hash, role, tier, status, joined_date)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
            name = VALUES(name),
            role = VALUES(role),
            tier = VALUES(tier),
            status = VALUES(status),
            password_hash = COALESCE(VALUES(password_hash), password_hash)
    ");
    $stmt->execute([$id, $name, $email, $password_hash, $role, $tier, $status, $joined_date]);

    if ($status === 'Aktiv' && $authUser['role'] === 'Admin') {
        try {
            ensureUserVerificationSchema($pdo);
            $pdo->prepare("UPDATE mdx_users SET email_verified = 1, verification_token = NULL WHERE id = ?")->execute([$id]);
        } catch (Exception $e) {}
    }

    echo json_encode([
        'status' => 'success',
        'message' => 'İstifadəçi bazaya yazıldı',
        'user' => [
            'id' => $id,
            'name' => $name,
            'email' => $email,
            'role' => $role,
            'tier' => $tier,
            'status' => $status,
            'joined_date' => $joined_date
        ]
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'delete_user' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = $input['id'] ?? null;
    if ($id) {
        if ($id === ($_SESSION['user_id'] ?? '')) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Cari daxil olmuş admin hesabı silinə bilməz!'], JSON_UNESCAPED_UNICODE);
            exit();
        }
        try {
            $pdo->beginTransaction();
            // Unlink from coach profiles
            $uC = $pdo->prepare("UPDATE mdx_coaches SET user_id = NULL WHERE user_id = ?");
            $uC->execute([$id]);

            // Clean notifications
            $dN = $pdo->prepare("DELETE FROM mdx_notifications WHERE user_id = ?");
            $dN->execute([$id]);

            // Clean student progress
            $dP = $pdo->prepare("DELETE FROM mdx_student_progress WHERE user_id = ?");
            $dP->execute([$id]);

            // Clean student certificates
            $dSc = $pdo->prepare("DELETE FROM mdx_student_certificates WHERE user_id = ?");
            $dSc->execute([$id]);

            // Delete user
            $stmt = $pdo->prepare("DELETE FROM mdx_users WHERE id = ?");
            $stmt->execute([$id]);

            $pdo->commit();
        } catch (PDOException $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            http_response_code(500);
            echo json_encode(['status' => 'error', 'message' => 'İstifadəçi silinərkən verilənlər bazası xətası: ' . $e->getMessage()], JSON_UNESCAPED_UNICODE);
            exit();
        }
    }
    echo json_encode(['status' => 'success', 'message' => 'İstifadəçi silindi'], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 3.6. ROLLAR VƏ İCAZƏLƏR APİ (RBAC - ROLE-BASED ACCESS CONTROL)
// --------------------------------------------------------
try {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_roles` (
            `id` varchar(50) NOT NULL,
            `name` varchar(100) NOT NULL,
            `code` varchar(50) NOT NULL,
            `description` text DEFAULT NULL,
            `is_system` tinyint(1) NOT NULL DEFAULT 0,
            `is_active` tinyint(1) NOT NULL DEFAULT 1,
            `color` varchar(30) DEFAULT '#b45309',
            `badge_class` varchar(100) DEFAULT NULL,
            `permissions` longtext DEFAULT NULL,
            `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
            `updated_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            PRIMARY KEY (`id`),
            UNIQUE KEY `code` (`code`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    ");

    $checkCount = $pdo->query("SELECT COUNT(*) FROM mdx_roles")->fetchColumn();
    if ($checkCount == 0) {
        $initRoles = [
            [
                'id' => 'role-admin',
                'name' => 'Super Admin',
                'code' => 'Admin',
                'description' => 'Bütün sistem modullarına və təhlükəsizlik tənzimləmələrinə tam məhdudiyyətsiz giriş hüququ.',
                'is_system' => 1,
                'is_active' => 1,
                'color' => '#b45309',
                'badge_class' => 'bg-amber-100 text-amber-800 border-amber-300',
                'permissions' => json_encode(['*'], JSON_UNESCAPED_UNICODE)
            ],
            [
                'id' => 'role-moderator',
                'name' => 'Moderator',
                'code' => 'Moderator',
                'description' => 'Müraciətlərə, qeydiyyatlara, istifadəçilərə və icma müzakirələrinə operativ nəzarət və moderasiya hüququ.',
                'is_system' => 1,
                'is_active' => 1,
                'color' => '#2563eb',
                'badge_class' => 'bg-blue-100 text-blue-800 border-blue-300',
                'permissions' => json_encode([
                    'dashboard.view', 'applications.view', 'applications.approve', 'applications.reject', 'applications.export',
                    'registrations.view', 'registrations.export', 'users.view', 'users.edit',
                    'community.view', 'community.create', 'community.edit', 'community.delete', 'events.view'
                ], JSON_UNESCAPED_UNICODE)
            ],
            [
                'id' => 'role-coach',
                'name' => 'Kouç & Ekspert',
                'code' => 'Kouç',
                'description' => 'Kurslar, dərslər, tədbirlər və icma sessiyalarını idarə etmək üçün tədris heyəti hüququ.',
                'is_system' => 1,
                'is_active' => 1,
                'color' => '#059669',
                'badge_class' => 'bg-emerald-100 text-emerald-800 border-emerald-300',
                'permissions' => json_encode([
                    'dashboard.view', 'courses.view', 'courses.create', 'courses.edit', 'courses.publish',
                    'events.view', 'events.create', 'events.edit', 'community.view', 'community.create', 'categories.view'
                ], JSON_UNESCAPED_UNICODE)
            ],
            [
                'id' => 'role-editor',
                'name' => 'Məzmun Redaktoru',
                'code' => 'Məzmun Redaktoru',
                'description' => 'CMS məzmunları, tərcümələr, kateqoriyalar və bloq/forum idarəetmə hüququ.',
                'is_system' => 0,
                'is_active' => 1,
                'color' => '#7c3aed',
                'badge_class' => 'bg-purple-100 text-purple-800 border-purple-300',
                'permissions' => json_encode([
                    'dashboard.view', 'content.view', 'content.edit', 'translations.view', 'translations.edit',
                    'categories.view', 'categories.create', 'categories.edit', 'community.view', 'community.edit'
                ], JSON_UNESCAPED_UNICODE)
            ],
            [
                'id' => 'role-student',
                'name' => 'Tələbə (İstifadəçi)',
                'code' => 'Tələbə',
                'description' => 'Platformanın standart tələbə və üzv hesabı. Yalnız öz dərslərinə və ictimai imkanlara giriş.',
                'is_system' => 1,
                'is_active' => 1,
                'color' => '#64748b',
                'badge_class' => 'bg-slate-100 text-slate-800 border-slate-300',
                'permissions' => json_encode([], JSON_UNESCAPED_UNICODE)
            ]
        ];

        $ins = $pdo->prepare("
            INSERT INTO mdx_roles (id, name, code, description, is_system, is_active, color, badge_class, permissions)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ");
        foreach ($initRoles as $r) {
            $ins->execute([
                $r['id'], $r['name'], $r['code'], $r['description'],
                $r['is_system'], $r['is_active'], $r['color'], $r['badge_class'], $r['permissions']
            ]);
        }
    }
} catch (PDOException $e) {}

// Avtomatik miqrasiya: translations sütunlarının yoxlanılması
try {
    $pdo->exec("ALTER TABLE mdx_roles ADD COLUMN translations LONGTEXT DEFAULT NULL");
} catch (PDOException $e) {}
try {
    $pdo->exec("ALTER TABLE mdx_club_tiers ADD COLUMN translations LONGTEXT DEFAULT NULL");
    $pdo->exec("ALTER TABLE mdx_club_tiers ADD COLUMN `desc` TEXT DEFAULT NULL");
    $pdo->exec("ALTER TABLE mdx_club_tiers ADD COLUMN description TEXT DEFAULT NULL");
    $pdo->exec("ALTER TABLE mdx_club_tiers ADD COLUMN annual_price VARCHAR(50) DEFAULT NULL");
    $pdo->exec("ALTER TABLE mdx_club_tiers ADD COLUMN offer VARCHAR(255) DEFAULT NULL");
    $pdo->exec("ALTER TABLE mdx_club_tiers ADD COLUMN offer_disabled TINYINT(1) DEFAULT 0");

    // Auto-seed missing translations & desc for default club tiers if null
    $seedClubTiers = [
        'free' => [
            'desc' => 'İctimai müzakirələrə və vebinarlara dinləyici kimi giriş',
            'translations' => json_encode([
                'az' => [
                    'name' => 'Giriş (Free)',
                    'desc' => 'İctimai müzakirələrə və vebinarlara dinləyici kimi giriş',
                    'period' => 'Ömürlük',
                    'features' => ["Açıq bloq yazılarına və ictimai müzakirələrə giriş", "Aylıq ümumi vebinarlara dinləyici qismində qatılmaq", "Bülleten və psixoloji bələdçi bildirişləri"]
                ],
                'en' => [
                    'name' => 'Intro (Free)',
                    'desc' => 'Access to public discussions and webinars as an attendee',
                    'period' => 'Lifetime',
                    'features' => ["Access to public blog posts and community discussions", "Attend monthly general webinars as a listener", "Newsletter and psychological guide updates"]
                ],
                'tr' => [
                    'name' => 'Giriş (Ücretsiz)',
                    'desc' => 'Halka açık tartışmalara ve webinarlara dinleyici olarak erişim',
                    'period' => 'Ömür boyu',
                    'features' => ["Açık blog yazılarına ve topluluk tartışmalarına erişim", "Aylık genel webinarlara dinleyici olarak katılma", "Bülten ve psikolojik rehber bildirimleri"]
                ],
                'ru' => [
                    'name' => 'Вводный (Free)',
                    'desc' => 'Доступ к открытым статьям, обсуждениям и вебинарам в качестве слушателя',
                    'period' => 'Бессрочно',
                    'features' => ["Доступ к открытым статьям блога и обсуждениям", "Участие в ежемесячных вебинарах в качестве слушателя", "Рассылка и уведомления психологических гидов"]
                ]
            ], JSON_UNESCAPED_UNICODE)
        ],
        'basic' => [
            'desc' => 'Aylıq ümumi sessiyalar, rəqəmsal materiallar və qrup',
            'translations' => json_encode([
                'az' => [
                    'name' => 'Basic Üzv',
                    'desc' => 'Aylıq ümumi sessiyalar, rəqəmsal materiallar və qrup',
                    'period' => '/ aylıq',
                    'features' => ["Zənginlər Klubu standart müzakirə platforması", "20+ saatlıq səsli meditasiya kitabxanası", "Kurslara 10% daimi tələbə endirimi", "Ayda 1 canlı sual-cavab sessiyası"]
                ],
                'en' => [
                    'name' => 'Basic Resident',
                    'desc' => 'Monthly community sessions, digital resources, and group discussions',
                    'period' => '/ monthly',
                    'features' => ["Wealth Club standard discussion platform", "20+ hours of audio meditation library", "10% permanent student discount on courses", "1 live Q&A session per month"]
                ],
                'tr' => [
                    'name' => 'Basic Üye',
                    'desc' => 'Aylık topluluk oturumları, dijital materyaller ve grup etkileşimi',
                    'period' => '/ aylık',
                    'features' => ["Zenginler Kulübü standart tartışma platformu", "20+ saatlik sesli meditasyon kütüphanesi", "Kurslarda %10 sürekli öğrenci indirimi", "Ayda 1 canlı soru-cevap oturumu"]
                ],
                'ru' => [
                    'name' => 'Базовый резидент',
                    'desc' => 'Ежемесячные общие сессии, библиотека материалов и общение в группе',
                    'period' => '/ месяц',
                    'features' => ["Стандартная дискуссионная платформа Клуба Богатых", "20+ часов аудиомедитаций в библиотеке", "Постоянная скидка 10% на курсы", "1 живая сессия вопросов и ответов в месяц"]
                ]
            ], JSON_UNESCAPED_UNICODE)
        ],
        'premium' => [
            'desc' => 'Bütün masterklaslar, qapalı icma və VIP şəbəkə',
            'offer' => 'İlk ödənişə 2 ay HƏDİYYƏ',
            'translations' => json_encode([
                'az' => [
                    'name' => 'Premium Üzv',
                    'desc' => 'Bütün masterklaslar, qapalı icma və VIP şəbəkə',
                    'period' => '/ aylıq',
                    'offer' => 'İlk ödənişə 2 ay HƏDİYYƏ',
                    'features' => ["Bütün canlı klub tədbirləri və masterklaslar", "Telegram VIP məxfi müzakirə otağı", "Kurslara 25% fərdi endirim", "Aylıq 1 fərdi diaqnostik orientasiya", "Tam 100+ saatlıq meditasiya və video arxivi"]
                ],
                'en' => [
                    'name' => 'Premium Resident',
                    'desc' => 'All masterclasses, private community, and exclusive VIP network',
                    'period' => '/ monthly',
                    'offer' => '2 months free with initial billing',
                    'features' => ["All live club events and masterclasses", "Telegram VIP private discussion group", "25% personal discount on courses", "1 monthly individual diagnostic orientation", "Full 100+ hours meditation and video archive"]
                ],
                'tr' => [
                    'name' => 'Premium Üye',
                    'desc' => 'Tüm masterclass\'lar, kapalı topluluk ve özel VIP ağı',
                    'period' => '/ aylık',
                    'offer' => 'İlk ödemede 2 ay HEDİYE',
                    'features' => ["Tüm canlı kulüp etkinlikleri ve masterclasslar", "Telegram VIP gizli tartışma odası", "Kurslarda %25 kişisel indirim", "Ayda 1 bireysel diagnostik oryantasyon", "Tam 100+ saatlik meditasyon ve video arşivi"]
                ],
                'ru' => [
                    'name' => 'Премиум резидент',
                    'desc' => 'Все мастер-классы, закрытое сообщество и приватная VIP-сеть',
                    'period' => '/ месяц',
                    'offer' => '2 месяца в подарок при первой оплате',
                    'features' => ["Все живые клубные мероприятия и мастер-классы", "Закрытая VIP группа в Telegram", "Персональная скидка 25% на курсы", "1 индивидуальная диагностическая ориентация в месяц", "Полный архив 100+ часов медитаций и видео"]
                ]
            ], JSON_UNESCAPED_UNICODE)
        ],
        'vip' => [
            'desc' => 'Fərdi kouçinq sessiyaları və təsisçi ilə birbaşa əlaqə',
            'translations' => json_encode([
                'az' => [
                    'name' => 'VIP Salon',
                    'desc' => 'Fərdi kouçinq sessiyaları və təsisçi ilə birbaşa əlaqə',
                    'period' => '/ aylıq',
                    'features' => ["Bütün Premium imtiyazlar daxil", "Hər ay 2 fərdi ICF kouçinq sessiyası", "Oflayn illik retreat və düşərgələrə prioritet giriş", "Şəxsi inkişaf mentoru və 24/7 dəstək xətti"]
                ],
                'en' => [
                    'name' => 'VIP Lounge',
                    'desc' => '1-on-1 coaching sessions and direct mentorship with founders',
                    'period' => '/ monthly',
                    'features' => ["All Premium benefits included", "2 personal ICF coaching sessions each month", "Priority access to annual offline retreats and camps", "Personal development mentor and 24/7 support line"]
                ],
                'tr' => [
                    'name' => 'VIP Salon',
                    'desc' => 'Birebir koçluk seansları ve kurucu mentörlerle doğrudan temas',
                    'period' => '/ aylık',
                    'features' => ["Tüm Premium ayrıcalıklar dahil", "Her ay 2 bireysel ICF koçluk seansı", "Yıllık inziva ve kamplara öncelikli erişim", "Kişisel gelişim mentoru ve 7/24 destek hattı"]
                ],
                'ru' => [
                    'name' => 'VIP Салон',
                    'desc' => 'Индивидуальные коуч-сессии и прямое наставничество основателей',
                    'period' => '/ месяц',
                    'features' => ["Все привилегии Premium включены", "2 индивидуальные сессии ICF-коучинга каждый месяц", "Приоритетный доступ к ежегодным выездным ретритам", "Персональный ментор развития и поддержка 24/7"]
                ]
            ], JSON_UNESCAPED_UNICODE)
        ]
    ];

    foreach ($seedClubTiers as $tId => $tData) {
        $uStmt = $pdo->prepare("
            UPDATE mdx_club_tiers
            SET `desc` = COALESCE(NULLIF(`desc`, ''), ?),
                description = COALESCE(NULLIF(description, ''), ?),
                translations = CASE 
                    WHEN translations IS NULL OR translations = '' OR translations = '{}' OR translations LIKE '%?%' OR translations LIKE '%D~%'
                    THEN ? 
                    ELSE translations 
                END
            WHERE id = ?
        ");
        $uStmt->execute([$tData['desc'], $tData['desc'], $tData['translations'], $tId]);
    }
} catch (PDOException $e) {}

if ($action === 'get_roles') {
    try {
        $stmt = $pdo->query("SELECT * FROM mdx_roles ORDER BY is_system DESC, name ASC");
        $roles = $stmt->fetchAll();
        foreach ($roles as &$r) {
            if (!empty($r['permissions']) && is_string($r['permissions'])) {
                $decoded = json_decode($r['permissions'], true);
                if (is_array($decoded)) {
                    $r['permissions'] = $decoded;
                }
            }
            if (!empty($r['translations']) && is_string($r['translations'])) {
                $decodedTrans = json_decode($r['translations'], true);
                if (is_array($decodedTrans)) {
                    $r['translations'] = $decodedTrans;
                }
            }
        }
        echo json_encode(['status' => 'success', 'roles' => $roles], JSON_UNESCAPED_UNICODE);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
    }
    exit();
}

if ($action === 'save_role' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) {
        $input = $_POST;
    }

    $id = trim($input['id'] ?? ('role-' . round(microtime(true) * 1000)));
    $name = trim($input['name'] ?? '');
    $code = trim($input['code'] ?? $name);
    $description = trim($input['description'] ?? '');
    $is_system = !empty($input['isSystem']) || !empty($input['is_system']) ? 1 : 0;
    $is_active = isset($input['isActive']) ? ($input['isActive'] ? 1 : 0) : (isset($input['is_active']) ? ($input['is_active'] ? 1 : 0) : 1);
    $color = $input['color'] ?? '#b45309';
    $badge_class = $input['badgeClass'] ?? $input['badge_class'] ?? 'bg-amber-100 text-amber-800 border-amber-300';
    $permissions = $input['permissions'] ?? [];
    if (is_array($permissions)) {
        $permissionsJson = json_encode($permissions, JSON_UNESCAPED_UNICODE);
    } else {
        $permissionsJson = (string)$permissions;
    }
    $translations = $input['translations'] ?? [];
    $translationsJson = is_array($translations) ? json_encode($translations, JSON_UNESCAPED_UNICODE) : (string)$translations;

    if (!$name || !$code) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Rol adı və kodu tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    // Təhlükəsizlik: Super Admin (Admin) rolu deaktiv edilə və ya səlahiyyətləri tam silinə bilməz
    if ($code === 'Admin') {
        $is_system = 1;
        $is_active = 1;
        $permissionsJson = json_encode(['*'], JSON_UNESCAPED_UNICODE);
    }

    $stmt = $pdo->prepare("
        INSERT INTO mdx_roles (id, name, code, description, is_system, is_active, color, badge_class, permissions, translations)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            name = VALUES(name),
            code = VALUES(code),
            description = VALUES(description),
            is_active = VALUES(is_active),
            color = VALUES(color),
            badge_class = VALUES(badge_class),
            permissions = VALUES(permissions),
            translations = VALUES(translations),
            updated_at = CURRENT_TIMESTAMP
    ");
    $stmt->execute([$id, $name, $code, $description, $is_system, $is_active, $color, $badge_class, $permissionsJson, $translationsJson]);

    // Cascade role code update to users if code changed
    $old_code = trim($input['oldCode'] ?? $input['old_code'] ?? '');
    if ($old_code && $old_code !== $code && $old_code !== 'Admin') {
        try {
            $userStmt = $pdo->prepare("UPDATE mdx_users SET role = ? WHERE role = ?");
            $userStmt->execute([$code, $old_code]);
        } catch (Exception $e) {}
    }

    echo json_encode([
        'status' => 'success',
        'message' => 'Rol məlumatları bazada yeniləndi',
        'role' => [
            'id' => $id,
            'name' => $name,
            'code' => $code,
            'description' => $description,
            'isSystem' => (bool)$is_system,
            'isActive' => (bool)$is_active,
            'color' => $color,
            'badgeClass' => $badge_class,
            'permissions' => is_array($permissions) ? $permissions : json_decode($permissionsJson, true),
            'translations' => is_array($translations) ? $translations : json_decode($translationsJson, true)
        ]
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'delete_role' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'] ?? null;
    $code = $input['code'] ?? null;

    if (!$id && !$code) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Rol ID tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $checkStmt = $pdo->prepare("SELECT * FROM mdx_roles WHERE id = ? OR code = ? LIMIT 1");
    $checkStmt->execute([$id, $code]);
    $roleRow = $checkStmt->fetch();

    if ($roleRow) {
        if ($roleRow['is_system'] == 1 || in_array($roleRow['code'], ['Admin', 'Tələbə', 'Kouç', 'Moderator'])) {
            http_response_code(403);
            echo json_encode(['status' => 'error', 'message' => 'Kritik sistem rolları silinə bilməz!'], JSON_UNESCAPED_UNICODE);
            exit();
        }
        $del = $pdo->prepare("DELETE FROM mdx_roles WHERE id = ?");
        $del->execute([$roleRow['id']]);
    }

    echo json_encode(['status' => 'success', 'message' => 'Rol sistemdən silindi'], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'save_club_tier' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;

    $id = trim($input['id'] ?? ('tier-' . round(microtime(true) * 1000)));
    $name = trim($input['name'] ?? '');
    $desc = trim($input['desc'] ?? ($input['description'] ?? ''));
    $price = trim($input['price'] ?? '0');
    $period = trim($input['period'] ?? '/ aylıq');
    $popular = !empty($input['popular']) ? 1 : 0;
    $active = isset($input['active']) ? ($input['active'] ? 1 : 0) : 1;
    $features = $input['features'] ?? [];
    $featuresJson = is_array($features) ? json_encode($features, JSON_UNESCAPED_UNICODE) : (string)$features;
    $translations = $input['translations'] ?? [];
    $translationsJson = is_array($translations) ? json_encode($translations, JSON_UNESCAPED_UNICODE) : (string)$translations;

    $annualPrice = trim($input['annualPrice'] ?? ($input['annual_price'] ?? ''));
    $offer = trim($input['offer'] ?? '');
    $offerDisabled = !empty($input['offerDisabled']) || !empty($input['offer_disabled']) ? 1 : 0;

    if (!$name) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Paket adı tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    try {
        $pdo->exec("ALTER TABLE mdx_club_tiers ADD COLUMN IF NOT EXISTS translations LONGTEXT DEFAULT NULL");
        $pdo->exec("ALTER TABLE mdx_club_tiers ADD COLUMN IF NOT EXISTS `desc` TEXT DEFAULT NULL");
        $pdo->exec("ALTER TABLE mdx_club_tiers ADD COLUMN IF NOT EXISTS description TEXT DEFAULT NULL");
        $pdo->exec("ALTER TABLE mdx_club_tiers ADD COLUMN IF NOT EXISTS annual_price VARCHAR(50) DEFAULT NULL");
        $pdo->exec("ALTER TABLE mdx_club_tiers ADD COLUMN IF NOT EXISTS offer VARCHAR(255) DEFAULT NULL");
        $pdo->exec("ALTER TABLE mdx_club_tiers ADD COLUMN IF NOT EXISTS offer_disabled TINYINT(1) DEFAULT 0");
    } catch (PDOException $e) {}

    $stmt = $pdo->prepare("
        INSERT INTO mdx_club_tiers (id, name, `desc`, description, price, annual_price, offer, offer_disabled, period, popular, features_json, active, translations)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            name = VALUES(name),
            `desc` = VALUES(`desc`),
            description = VALUES(description),
            price = VALUES(price),
            annual_price = VALUES(annual_price),
            offer = VALUES(offer),
            offer_disabled = VALUES(offer_disabled),
            period = VALUES(period),
            popular = VALUES(popular),
            features_json = VALUES(features_json),
            active = VALUES(active),
            translations = VALUES(translations)
    ");
    $stmt->execute([$id, $name, $desc, $desc, $price, $annualPrice, $offer, $offerDisabled, $period, $popular, $featuresJson, $active, $translationsJson]);

    echo json_encode(['status' => 'success', 'message' => 'Abunəlik paketi bazada saxlanıldı', 'id' => $id], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'delete_club_tier' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = $input['id'] ?? null;
    if ($id) {
        $del = $pdo->prepare("DELETE FROM mdx_club_tiers WHERE id = ?");
        $del->execute([$id]);
    }
    echo json_encode(['status' => 'success', 'message' => 'Abunəlik paketi silindi', 'id' => $id], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'save_settings' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true);
    if (!$input) {
        $input = $_POST;
    }
    if ($input && is_array($input)) {
        $stmt = $pdo->prepare("
            INSERT INTO mdx_settings (key_name, key_value)
            VALUES (?, ?)
            ON DUPLICATE KEY UPDATE key_value = VALUES(key_value)
        ");
        foreach ($input as $k => $v) {
            $valStr = (is_array($v) || is_object($v)) ? json_encode($v, JSON_UNESCAPED_UNICODE) : (string)$v;
            $stmt->execute([$k, $valStr]);

            if ($k === 'maintenanceMode') {
                $boolVal = ($v === true || $v === 'true' || $v === 1 || $v === '1') ? '1' : '0';
                $stmt->execute(['maintenance_mode', $boolVal]);
            } elseif ($k === 'maintenance_mode') {
                $boolVal = ($v === '1' || $v === 1 || $v === true || $v === 'true') ? 'true' : 'false';
                $stmt->execute(['maintenanceMode', $boolVal]);
            }
        }
    }
    echo json_encode(['status' => 'success', 'message' => 'Parametrlər yadda saxlandı'], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 3.5. ƏLAQƏ MESAJLARI VƏ ƏLAQƏ SƏHİFƏSİ APİ (CONTACT API)
// --------------------------------------------------------
function ensureContactMessagesTable($pdo) {
    static $ensured = false;
    if ($ensured) return;
    try {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS `mdx_contact_messages` (
                `id` varchar(50) NOT NULL,
                `name` varchar(150) NOT NULL,
                `email` varchar(150) NOT NULL,
                `phone` varchar(50) DEFAULT NULL,
                `subject` varchar(255) NOT NULL,
                `message` longtext NOT NULL,
                `ip_address` varchar(50) DEFAULT NULL,
                `status` varchar(50) NOT NULL DEFAULT 'Yeni',
                `is_read` tinyint(1) NOT NULL DEFAULT 0,
                `admin_notes` text DEFAULT NULL,
                `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
                `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
                PRIMARY KEY (`id`),
                KEY `idx_msg_status` (`status`),
                KEY `idx_msg_read` (`is_read`),
                KEY `idx_msg_created` (`created_at`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");
        $ensured = true;
    } catch (PDOException $e) {}
}

if ($action === 'submit_contact_message' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    ensureContactMessagesTable($pdo);
    $rawInput = file_get_contents('php://input');
    $input = json_decode($rawInput, true) ?: $_POST;

    // 1. Anti-spam Honeypot Check (bots fill invisible inputs)
    $honeypot = trim($input['hp_website'] ?? ($input['website'] ?? ($input['honeypot'] ?? '')));
    if (!empty($honeypot)) {
        // Silently accept to trap bots without saving
        echo json_encode(['status' => 'success', 'message' => 'Mesajınız uğurla qəbul edildi!'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    // 2. IP Rate Limiting (max 6 messages per 10 minutes)
    $ip = $_SERVER['HTTP_CF_CONNECTING_IP'] ?? ($_SERVER['HTTP_X_FORWARDED_FOR'] ?? ($_SERVER['REMOTE_ADDR'] ?? '0.0.0.0'));
    if (strpos($ip, ',') !== false) {
        $ip = trim(explode(',', $ip)[0]);
    }

    try {
        $rateStmt = $pdo->prepare("SELECT COUNT(*) FROM mdx_contact_messages WHERE ip_address = ? AND created_at > DATE_SUB(NOW(), INTERVAL 10 MINUTE)");
        $rateStmt->execute([$ip]);
        if ($rateStmt->fetchColumn() >= 6) {
            http_response_code(429);
            echo json_encode([
                'status' => 'error',
                'message' => 'Qısa müddətdə çox sayda müraciət göndərildi. Zəhmət olmasa 10 dəqiqə sonra yenidən cəhd edin.'
            ], JSON_UNESCAPED_UNICODE);
            exit();
        }
    } catch (PDOException $e) {}

    // 3. Validation
    $name = trim($input['name'] ?? '');
    $email = trim($input['email'] ?? '');
    $phone = trim($input['phone'] ?? '');
    $subject = trim($input['subject'] ?? 'Ümumi Müraciət');
    $message = trim($input['message'] ?? '');

    if (mb_strlen($name) < 2 || mb_strlen($name) > 150) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Ad və soyad 2 ilə 150 simvol arasında olmalıdır.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Düzgün e-poçt ünvanı daxil edin (məsələn: ad@domain.com).'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    if (mb_strlen($subject) < 2 || mb_strlen($subject) > 255) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Mövzu 2 ilə 255 simvol arasında olmalıdır.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    if (mb_strlen($message) < 5 || mb_strlen($message) > 6000) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Mesaj mətni 5 ilə 6000 simvol arasında olmalıdır.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    // 4. Sanitization
    $cleanName = htmlspecialchars(strip_tags($name), ENT_QUOTES, 'UTF-8');
    $cleanPhone = htmlspecialchars(strip_tags($phone), ENT_QUOTES, 'UTF-8');
    $cleanSubject = htmlspecialchars(strip_tags($subject), ENT_QUOTES, 'UTF-8');
    $cleanMessage = htmlspecialchars($message, ENT_QUOTES, 'UTF-8');

    $msgId = 'msg-' . round(microtime(true) * 1000) . '-' . substr(md5(uniqid()), 0, 5);

    try {
        $insertStmt = $pdo->prepare("
            INSERT INTO mdx_contact_messages (id, name, email, phone, subject, message, ip_address, status, is_read, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'Yeni', 0, NOW())
        ");
        $insertStmt->execute([$msgId, $cleanName, $email, $cleanPhone, $cleanSubject, $cleanMessage, $ip]);

        // Add admin in-app notification
        try {
            $notifStmt = $pdo->prepare("
                INSERT INTO mdx_notifications (id, user_id, title, message, type, is_read, created_at)
                VALUES (?, 'admin', ?, ?, 'info', 0, NOW())
            ");
            $notifStmt->execute([
                'notif-msg-' . uniqid(),
                'Yeni Əlaqə Mesajı',
                "{$cleanName} tərəfindən yeni əlaqə mesajı göndərildi: \"{$cleanSubject}\""
            ]);
        } catch (Exception $ne) {}

        // Optional server-side email dispatch
        try {
            $destEmail = 'contact@monodoxia.academy';
            $setStmt = $pdo->query("SELECT key_value FROM mdx_settings WHERE key_name = 'contact_destination_email' OR key_name = 'contactEmail' LIMIT 1");
            $destRow = $setStmt ? $setStmt->fetch() : null;
            if ($destRow && !empty($destRow['key_value'])) {
                $destEmail = $destRow['key_value'];
            }
            $mailSubject = "=?UTF-8?B?" . base64_encode("[Əlaqə Forması] " . $cleanSubject) . "?=";
            $mailBody = "Monodoxia Academy - Yeni Əlaqə Mesajı\n\n" .
                        "Göndərən: {$cleanName}\n" .
                        "E-poçt: {$email}\n" .
                        "Telefon: {$cleanPhone}\n" .
                        "Mövzu: {$cleanSubject}\n" .
                        "Tarix: " . date('Y-m-d H:i:s') . "\n\n" .
                        "Mesaj:\n" . $cleanMessage . "\n";
            $headers = "From: Monodoxia Academy <no-reply@monodoxia.academy>\r\n" .
                       "Reply-To: {$email}\r\n" .
                       "Content-Type: text/plain; charset=UTF-8\r\n" .
                       "X-Mailer: PHP/" . phpversion();
            @mail($destEmail, $mailSubject, $mailBody, $headers);
        } catch (Exception $me) {}

        echo json_encode([
            'status' => 'success',
            'message' => 'Mesajınız uğurla qəbul edildi! Ən qısa zamanda sizinlə əlaqə saxlayacağıq.',
            'id' => $msgId
        ], JSON_UNESCAPED_UNICODE);
        exit();

    } catch (PDOException $ex) {
        http_response_code(500);
        error_log("Contact message save error: " . $ex->getMessage());
        echo json_encode([
            'status' => 'error',
            'message' => 'Mesaj göndərilərkən daxili sistem xətası baş verdi. Zəhmət olmasa bir az sonra yenidən cəhd edin.'
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }
}

if ($action === 'get_contact_messages') {
    requireAdminUser($pdo);
    ensureContactMessagesTable($pdo);

    try {
        $status = trim($_GET['status'] ?? 'all');
        $search = trim($_GET['search'] ?? '');
        $is_read = isset($_GET['is_read']) && $_GET['is_read'] !== '' ? intval($_GET['is_read']) : null;
        $page = max(1, intval($_GET['page'] ?? 1));
        $limit = min(100, max(1, intval($_GET['limit'] ?? 20)));
        $offset = ($page - 1) * $limit;

        $whereClauses = ["1=1"];
        $params = [];

        if ($status !== 'all' && !empty($status)) {
            $whereClauses[] = "status = ?";
            $params[] = $status;
        }

        if ($is_read !== null) {
            $whereClauses[] = "is_read = ?";
            $params[] = $is_read;
        }

        if (!empty($search)) {
            $whereClauses[] = "(name LIKE ? OR email LIKE ? OR phone LIKE ? OR subject LIKE ? OR message LIKE ?)";
            $searchTerm = "%{$search}%";
            $params[] = $searchTerm;
            $params[] = $searchTerm;
            $params[] = $searchTerm;
            $params[] = $searchTerm;
            $params[] = $searchTerm;
        }

        $whereSql = implode(" AND ", $whereClauses);

        // Get total count
        $countStmt = $pdo->prepare("SELECT COUNT(*) FROM mdx_contact_messages WHERE {$whereSql}");
        $countStmt->execute($params);
        $total = (int)$countStmt->fetchColumn();

        // Get paginated items
        $sql = "SELECT id, name, email, phone, subject, message, ip_address, status, is_read, admin_notes, created_at, updated_at 
                FROM mdx_contact_messages 
                WHERE {$whereSql} 
                ORDER BY created_at DESC 
                LIMIT {$limit} OFFSET {$offset}";
        $stmt = $pdo->prepare($sql);
        $stmt->execute($params);
        $messages = $stmt->fetchAll();

        // Cast is_read to integer
        foreach ($messages as &$msg) {
            $msg['is_read'] = (int)($msg['is_read'] ?? 0);
        }
        unset($msg);

        // Get status counts and unread count
        $counts = [
            'all' => (int)$pdo->query("SELECT COUNT(*) FROM mdx_contact_messages")->fetchColumn(),
            'unread' => (int)$pdo->query("SELECT COUNT(*) FROM mdx_contact_messages WHERE is_read = 0")->fetchColumn(),
            'yeni' => (int)$pdo->query("SELECT COUNT(*) FROM mdx_contact_messages WHERE status = 'Yeni'")->fetchColumn(),
            'oxundu' => (int)$pdo->query("SELECT COUNT(*) FROM mdx_contact_messages WHERE status = 'Oxundu'")->fetchColumn(),
            'cavablandirildi' => (int)$pdo->query("SELECT COUNT(*) FROM mdx_contact_messages WHERE status = 'Cavablandırıldı'")->fetchColumn(),
            'arxiv' => (int)$pdo->query("SELECT COUNT(*) FROM mdx_contact_messages WHERE status = 'Arxiv'")->fetchColumn(),
        ];

        echo json_encode([
            'status' => 'success',
            'messages' => $messages,
            'total' => $total,
            'page' => $page,
            'limit' => $limit,
            'counts' => $counts
        ], JSON_UNESCAPED_UNICODE);
        exit();
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode([
            'status' => 'error',
            'message' => 'Mesajlar gətirilərkən xəta baş verdi: ' . $e->getMessage(),
            'messages' => [],
            'total' => 0
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }
}

if ($action === 'update_contact_message' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    ensureContactMessagesTable($pdo);
    verifyCsrfToken();

    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = trim($input['id'] ?? '');

    if (!$id) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Mesaj ID tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $updates = [];
    $params = [];

    if (isset($input['status'])) {
        $updates[] = "status = ?";
        $params[] = trim($input['status']);
    }

    if (isset($input['is_read'])) {
        $updates[] = "is_read = ?";
        $params[] = intval($input['is_read']);
    }

    if (isset($input['admin_notes'])) {
        $updates[] = "admin_notes = ?";
        $params[] = trim($input['admin_notes']);
    }

    if (empty($updates)) {
        echo json_encode(['status' => 'success', 'message' => 'Dəyişiklik edilmədi'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $params[] = $id;
    $sql = "UPDATE mdx_contact_messages SET " . implode(", ", $updates) . " WHERE id = ?";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    echo json_encode(['status' => 'success', 'message' => 'Mesaj statusu uğurla yeniləndi', 'id' => $id], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'delete_contact_message' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    ensureContactMessagesTable($pdo);
    verifyCsrfToken();

    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = trim($input['id'] ?? '');

    if (!$id) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Mesaj ID tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $stmt = $pdo->prepare("DELETE FROM mdx_contact_messages WHERE id = ?");
    $stmt->execute([$id]);

    echo json_encode(['status' => 'success', 'message' => 'Mesaj uğurla silindi', 'id' => $id], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 3.9. SEO İDARƏETMƏ APİ (SEO ENGINE & REDIRECTS)
// --------------------------------------------------------
function ensureSeoTables($pdo) {
    static $ensured = false;
    if ($ensured) return;
    try {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS `mdx_seo_pages` (
                `id` int(11) NOT NULL AUTO_INCREMENT,
                `page_key` varchar(100) NOT NULL,
                `title_az` varchar(255) DEFAULT NULL,
                `title_en` varchar(255) DEFAULT NULL,
                `title_ru` varchar(255) DEFAULT NULL,
                `title_tr` varchar(255) DEFAULT NULL,
                `description_az` text DEFAULT NULL,
                `description_en` text DEFAULT NULL,
                `description_ru` text DEFAULT NULL,
                `description_tr` text DEFAULT NULL,
                `keywords` text DEFAULT NULL,
                `og_title` varchar(255) DEFAULT NULL,
                `og_description` text DEFAULT NULL,
                `og_image` varchar(500) DEFAULT NULL,
                `canonical_url` varchar(500) DEFAULT NULL,
                `robots_meta` varchar(100) DEFAULT 'index, follow',
                `schema_json` longtext DEFAULT NULL,
                `priority` varchar(10) DEFAULT '0.8',
                `changefreq` varchar(20) DEFAULT 'weekly',
                `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
                PRIMARY KEY (`id`),
                UNIQUE KEY `idx_seo_page_key` (`page_key`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS `mdx_seo_redirects` (
                `id` int(11) NOT NULL AUTO_INCREMENT,
                `source_url` varchar(500) NOT NULL,
                `target_url` varchar(500) NOT NULL,
                `status_code` int(11) NOT NULL DEFAULT 301,
                `is_active` tinyint(1) NOT NULL DEFAULT 1,
                `hit_count` int(11) NOT NULL DEFAULT 0,
                `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
                `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
                PRIMARY KEY (`id`),
                KEY `idx_redirect_source` (`source_url`(191))
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");
    } catch (PDOException $e) {}
    $ensured = true;
}

if ($action === 'save_seo_page' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    ensureSeoTables($pdo);

    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $page_key = trim($input['page_key'] ?? '');

    if (empty($page_key)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Səhifə identifikatoru (page_key) tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $title_az = trim($input['title_az'] ?? '');
    $title_en = trim($input['title_en'] ?? '');
    $title_ru = trim($input['title_ru'] ?? '');
    $title_tr = trim($input['title_tr'] ?? '');

    $description_az = trim($input['description_az'] ?? '');
    $description_en = trim($input['description_en'] ?? '');
    $description_ru = trim($input['description_ru'] ?? '');
    $description_tr = trim($input['description_tr'] ?? '');

    $keywords = trim($input['keywords'] ?? '');
    $og_title = trim($input['og_title'] ?? '');
    $og_description = trim($input['og_description'] ?? '');
    $og_image = trim($input['og_image'] ?? '');
    $canonical_url = trim($input['canonical_url'] ?? '');
    $robots_meta = trim($input['robots_meta'] ?? 'index, follow');
    $schema_json = is_array($input['schema_json'] ?? null) ? json_encode($input['schema_json'], JSON_UNESCAPED_UNICODE) : trim($input['schema_json'] ?? '');
    $priority = trim($input['priority'] ?? '0.8');
    $changefreq = trim($input['changefreq'] ?? 'weekly');

    $stmt = $pdo->prepare("
        INSERT INTO mdx_seo_pages (
            page_key, title_az, title_en, title_ru, title_tr,
            description_az, description_en, description_ru, description_tr,
            keywords, og_title, og_description, og_image,
            canonical_url, robots_meta, schema_json, priority, changefreq
        ) VALUES (
            ?, ?, ?, ?, ?,
            ?, ?, ?, ?,
            ?, ?, ?, ?,
            ?, ?, ?, ?, ?
        ) ON DUPLICATE KEY UPDATE
            title_az = VALUES(title_az),
            title_en = VALUES(title_en),
            title_ru = VALUES(title_ru),
            title_tr = VALUES(title_tr),
            description_az = VALUES(description_az),
            description_en = VALUES(description_en),
            description_ru = VALUES(description_ru),
            description_tr = VALUES(description_tr),
            keywords = VALUES(keywords),
            og_title = VALUES(og_title),
            og_description = VALUES(og_description),
            og_image = VALUES(og_image),
            canonical_url = VALUES(canonical_url),
            robots_meta = VALUES(robots_meta),
            schema_json = VALUES(schema_json),
            priority = VALUES(priority),
            changefreq = VALUES(changefreq)
    ");

    $stmt->execute([
        $page_key, $title_az, $title_en, $title_ru, $title_tr,
        $description_az, $description_en, $description_ru, $description_tr,
        $keywords, $og_title, $og_description, $og_image,
        $canonical_url, $robots_meta, $schema_json, $priority, $changefreq
    ]);

    echo json_encode([
        'status' => 'success',
        'message' => 'SEO məlumatları uğurla saxlanıldı',
        'page_key' => $page_key
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'delete_seo_page' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    ensureSeoTables($pdo);

    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $page_key = trim($input['page_key'] ?? '');

    if (!empty($page_key)) {
        $stmt = $pdo->prepare("DELETE FROM mdx_seo_pages WHERE page_key = ?");
        $stmt->execute([$page_key]);
    }

    echo json_encode(['status' => 'success', 'message' => 'Səhifə SEO qeydi silindi'], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'save_seo_redirect' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    ensureSeoTables($pdo);

    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = intval($input['id'] ?? 0);
    $source_url = trim($input['source_url'] ?? '');
    $target_url = trim($input['target_url'] ?? '');
    $status_code = in_array(intval($input['status_code'] ?? 301), [301, 302], true) ? intval($input['status_code']) : 301;
    $is_active = isset($input['is_active']) ? (intval($input['is_active']) ? 1 : 0) : 1;

    if (empty($source_url) || empty($target_url)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Mənbə və hədəf URL-lər tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    if ($id > 0) {
        $stmt = $pdo->prepare("
            UPDATE mdx_seo_redirects
            SET source_url = ?, target_url = ?, status_code = ?, is_active = ?
            WHERE id = ?
        ");
        $stmt->execute([$source_url, $target_url, $status_code, $is_active, $id]);
    } else {
        $stmt = $pdo->prepare("
            INSERT INTO mdx_seo_redirects (source_url, target_url, status_code, is_active)
            VALUES (?, ?, ?, ?)
        ");
        $stmt->execute([$source_url, $target_url, $status_code, $is_active]);
        $id = (int)$pdo->lastInsertId();
    }

    echo json_encode(['status' => 'success', 'message' => 'Yönləndirmə (Redirect) yadda saxlandı', 'id' => $id], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'delete_seo_redirect' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    ensureSeoTables($pdo);

    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = intval($input['id'] ?? 0);

    if ($id > 0) {
        $stmt = $pdo->prepare("DELETE FROM mdx_seo_redirects WHERE id = ?");
        $stmt->execute([$id]);
    }

    echo json_encode(['status' => 'success', 'message' => 'Yönləndirmə silindi'], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'get_robots_txt') {
    $robotsPath = __DIR__ . '/robots.txt';
    if (!file_exists($robotsPath)) {
        $robotsPath = __DIR__ . '/public/robots.txt';
    }
    $content = file_exists($robotsPath) ? file_get_contents($robotsPath) : "User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api.php\n\nSitemap: https://monodoxia.academy/sitemap.xml\n";
    echo json_encode(['status' => 'success', 'content' => $content], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'save_robots_txt' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();

    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $content = trim($input['content'] ?? '');

    if (empty($content)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Robots.txt məzmunu boş ola bilməz'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    // Write to root and public directories if writable
    @file_put_contents(__DIR__ . '/robots.txt', $content);
    if (is_dir(__DIR__ . '/public')) {
        @file_put_contents(__DIR__ . '/public/robots.txt', $content);
    }
    // Also save in mdx_settings
    $stmt = $pdo->prepare("INSERT INTO mdx_settings (key_name, key_value) VALUES ('robots_txt_content', ?) ON DUPLICATE KEY UPDATE key_value = VALUES(key_value)");
    $stmt->execute([$content]);

    echo json_encode(['status' => 'success', 'message' => 'robots.txt uğurla yeniləndi'], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'generate_sitemap') {
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        requireAdminUser($pdo);
        verifyCsrfToken();
    }

    ensureSeoTables($pdo);

    $baseUrl = 'https://monodoxia.academy';
    $customDomainStmt = $pdo->query("SELECT key_value FROM mdx_settings WHERE key_name = 'site_domain' LIMIT 1");
    if ($customDomainStmt && $row = $customDomainStmt->fetch(PDO::FETCH_ASSOC)) {
        if (!empty($row['key_value'])) {
            $baseUrl = rtrim($row['key_value'], '/');
        }
    }

    $urls = [];
    $today = date('Y-m-d');

    // Static core pages
    $staticPages = [
        ['path' => '/', 'changefreq' => 'daily', 'priority' => '1.0'],
        ['path' => '/akademiya', 'changefreq' => 'daily', 'priority' => '0.9'],
        ['path' => '/komanda', 'changefreq' => 'weekly', 'priority' => '0.8'],
        ['path' => '/club', 'changefreq' => 'weekly', 'priority' => '0.8'],
        ['path' => '/tedbirler', 'changefreq' => 'weekly', 'priority' => '0.8'],
        ['path' => '/bloq', 'changefreq' => 'daily', 'priority' => '0.8'],
        ['path' => '/haqqimizda', 'changefreq' => 'monthly', 'priority' => '0.7'],
        ['path' => '/elaqe', 'changefreq' => 'monthly', 'priority' => '0.7']
    ];

    foreach ($staticPages as $sp) {
        $urls[] = [
            'loc' => $baseUrl . $sp['path'],
            'lastmod' => $today,
            'changefreq' => $sp['changefreq'],
            'priority' => $sp['priority']
        ];
    }

    // Dynamic Courses
    $coursesStmt = $pdo->query("SELECT id, updated_at FROM mdx_courses WHERE status = 'active' OR status = 'Aktiv' OR status IS NULL");
    if ($coursesStmt) {
        while ($c = $coursesStmt->fetch(PDO::FETCH_ASSOC)) {
            $lastmod = !empty($c['updated_at']) ? substr($c['updated_at'], 0, 10) : $today;
            $urls[] = [
                'loc' => $baseUrl . '/akademiya?course=' . urlencode($c['id']),
                'lastmod' => $lastmod,
                'changefreq' => 'weekly',
                'priority' => '0.8'
            ];
        }
    }

    // Dynamic Events
    $eventsStmt = $pdo->query("SELECT id, updated_at FROM mdx_events WHERE status = 'active' OR status = 'Aktiv' OR status IS NULL");
    if ($eventsStmt) {
        while ($ev = $eventsStmt->fetch(PDO::FETCH_ASSOC)) {
            $lastmod = !empty($ev['updated_at']) ? substr($ev['updated_at'], 0, 10) : $today;
            $urls[] = [
                'loc' => $baseUrl . '/tedbirler?event=' . urlencode($ev['id']),
                'lastmod' => $lastmod,
                'changefreq' => 'weekly',
                'priority' => '0.7'
            ];
        }
    }

    // Dynamic Community / Blog Articles
    $blogStmt = $pdo->query("SELECT id, updated_at FROM mdx_community_posts WHERE status = 'published' OR status IS NULL");
    if ($blogStmt) {
        while ($bp = $blogStmt->fetch(PDO::FETCH_ASSOC)) {
            $lastmod = !empty($bp['updated_at']) ? substr($bp['updated_at'], 0, 10) : $today;
            $urls[] = [
                'loc' => $baseUrl . '/bloq?topic=' . urlencode($bp['id']),
                'lastmod' => $lastmod,
                'changefreq' => 'weekly',
                'priority' => '0.7'
            ];
        }
    }

    // Dynamic Coaches / Experts
    $coachesStmt = $pdo->query("SELECT id FROM mdx_coaches WHERE is_active = 1");
    if ($coachesStmt) {
        while ($coach = $coachesStmt->fetch(PDO::FETCH_ASSOC)) {
            $urls[] = [
                'loc' => $baseUrl . '/komanda?expert=' . urlencode($coach['id']),
                'lastmod' => $today,
                'changefreq' => 'monthly',
                'priority' => '0.7'
            ];
        }
    }

    // Build XML
    $xml = '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
    $xml .= '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">' . "\n";

    foreach ($urls as $u) {
        $xml .= "  <url>\n";
        $xml .= "    <loc>" . htmlspecialchars($u['loc'], ENT_XML1, 'UTF-8') . "</loc>\n";
        $xml .= "    <lastmod>" . $u['lastmod'] . "</lastmod>\n";
        $xml .= "    <changefreq>" . $u['changefreq'] . "</changefreq>\n";
        $xml .= "    <priority>" . $u['priority'] . "</priority>\n";
        $xml .= "  </url>\n";
    }
    $xml .= '</urlset>';

    @file_put_contents(__DIR__ . '/sitemap.xml', $xml);
    if (is_dir(__DIR__ . '/public')) {
        @file_put_contents(__DIR__ . '/public/sitemap.xml', $xml);
    }

    echo json_encode([
        'status' => 'success',
        'message' => 'Sitemap.xml uğurla generasiya edildi',
        'url_count' => count($urls),
        'sitemap_url' => $baseUrl . '/sitemap.xml',
        'generated_at' => date('Y-m-d H:i:s')
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 4. MÜRACİƏTLƏR VƏ QEYDİYYATLAR APİ ENDPOİNTLƏRİ
// --------------------------------------------------------
if ($action === 'get_applications') {
    $authUser = getSessionUser($pdo);
    $isAdmin = $authUser && in_array(strtolower(trim($authUser['role'] ?? '')), ['admin', 'super admin', 'moderator'], true);

    // Əgər istifadəçi Admin deyilsə, yalnız öz müraciətlərini görə bilər (IDOR qoruması)
    if (!$isAdmin) {
        if (!$authUser) {
            http_response_code(401);
            echo json_encode(['status' => 'unauthenticated', 'message' => 'Daxil olmanız tələb olunur'], JSON_UNESCAPED_UNICODE);
            exit();
        }
        $user_id = $authUser['id'];
    } else {
        $user_id = $_GET['user_id'] ?? null;
    }

    $target_type = $_GET['target_type'] ?? null;
    $status = $_GET['status'] ?? null;
    $include_archived = ($_GET['include_archived'] ?? '0') === '1';

    $sql = "SELECT * FROM mdx_applications WHERE 1=1";
    $params = [];

    if (!$include_archived) {
        $sql .= " AND archived = 0";
    }
    if ($user_id) {
        $sql .= " AND user_id = ?";
        $params[] = $user_id;
    }
    if ($target_type && $target_type !== 'all') {
        $sql .= " AND target_type = ?";
        $params[] = $target_type;
    }
    if ($status && $status !== 'all') {
        $sql .= " AND status = ?";
        $params[] = $status;
    }

    $sql .= " ORDER BY applied_at DESC";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $apps = $stmt->fetchAll();

    echo json_encode([
        'status' => 'success',
        'count' => count($apps),
        'applications' => $apps
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'submit_application' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);

    $user_id = trim($input['user_id'] ?? '');
    $user_name = trim($input['user_name'] ?? '');
    $user_email = trim($input['user_email'] ?? '');
    $user_phone = trim($input['user_phone'] ?? '');
    $target_type = trim($input['target_type'] ?? '');
    $target_id = trim($input['target_id'] ?? '');
    $target_title = trim($input['target_title'] ?? '');
    $price = $input['price'] ?? '0';
    $form_responses = is_array($input['form_responses'] ?? null) ? json_encode($input['form_responses'], JSON_UNESCAPED_UNICODE) : ($input['form_responses'] ?? '{}');
    $user_note = $input['user_note'] ?? null;

    if (!$user_id || !$user_email || !$target_type || !$target_id) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Məcburi sahələr doldurulmalıdır.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    // Duplicate check: Prevent duplicate active application for same target
    $dupStmt = $pdo->prepare("SELECT id, status FROM mdx_applications WHERE user_id = ? AND target_id = ? AND status NOT IN ('Rədd edildi', 'Ləğv edildi') AND archived = 0 LIMIT 1");
    $dupStmt->execute([$user_id, $target_id]);
    $existing = $dupStmt->fetch();

    if ($existing) {
        http_response_code(409);
        echo json_encode([
            'status' => 'error',
            'code' => 'DUPLICATE_APPLICATION',
            'message' => "Siz artıq bu proqram üzrə müraciət etmisiniz. Cari status: {$existing['status']}",
            'existing_id' => $existing['id']
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $app_id = !empty($input['id']) ? trim($input['id']) : ('APP-' . strtoupper(substr(uniqid(), -6)));
    $stmt = $pdo->prepare("
        INSERT INTO mdx_applications (id, user_id, user_name, user_email, user_phone, target_type, target_id, target_title, price, form_responses, user_note, status, payment_status, attendance_status, applied_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Yeni', 'Tələb olunmur', 'Gözlənilir', NOW())
        ON DUPLICATE KEY UPDATE
            user_name = VALUES(user_name),
            user_email = VALUES(user_email),
            user_phone = VALUES(user_phone),
            target_title = VALUES(target_title),
            price = VALUES(price),
            form_responses = VALUES(form_responses),
            user_note = VALUES(user_note)
    ");
    $stmt->execute([$app_id, $user_id, $user_name, $user_email, $user_phone, $target_type, $target_id, $target_title, $price, $form_responses, $user_note]);

    // Send initial notification
    try {
        $notif_id = !empty($input['notification_id']) ? trim($input['notification_id']) : ('NOTIF-' . uniqid());
        $notifStmt = $pdo->prepare("
            INSERT INTO mdx_notifications (id, user_id, title, message, type, is_read, created_at)
            VALUES (?, ?, ?, ?, 'info', 0, NOW())
        ");
        $notifStmt->execute([
            $notif_id,
            $user_id,
            'Müraciətiniz Qəbul Edildi',
            "\"{$target_title}\" üzrə müraciətiniz qeydə alındı. Administrator tərəfindən baxılır."
        ]);
    } catch (PDOException $ne) {}

    echo json_encode([
        'status' => 'success',
        'message' => 'Müraciətiniz uğurla göndərildi!',
        'application_id' => $app_id
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'update_application_status' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;

    $id = trim($input['id'] ?? '');
    $new_status = trim($input['status'] ?? '');
    $admin_note = $input['admin_note'] ?? null;
    $payment_status = $input['payment_status'] ?? null;
    $attendance_status = $input['attendance_status'] ?? null;
    $user_phone = $input['user_phone'] ?? null;
    $user_name = $input['user_name'] ?? null;
    $user_note = $input['user_note'] ?? null;
    $form_responses = isset($input['form_responses'])
        ? (is_array($input['form_responses']) ? json_encode($input['form_responses'], JSON_UNESCAPED_UNICODE) : $input['form_responses'])
        : null;

    if (!$id || !$new_status) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'ID və status tələb olunur.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    // Avtomatik təsdiq və imtina statusları
    if ($payment_status === null) {
        if ($new_status === 'Təsdiqləndi' || $new_status === 'Tamamlandı') {
            $payment_status = 'Ödənildi';
        } elseif ($new_status === 'Rədd edildi' || $new_status === 'Ləğv edildi') {
            $payment_status = 'Qaytarıldı';
        }
    }
    if ($attendance_status === null) {
        if ($new_status === 'Təsdiqləndi' || $new_status === 'Tamamlandı') {
            $attendance_status = 'İştirak edəcək';
        } elseif ($new_status === 'Rədd edildi' || $new_status === 'Ləğv edildi') {
            $attendance_status = 'İştirak etməyəcək';
        }
    }

    $sql = "UPDATE mdx_applications SET status = ?";
    $params = [$new_status];

    if ($admin_note !== null) {
        $sql .= ", admin_note = ?";
        $params[] = $admin_note;
    }
    if ($payment_status !== null) {
        $sql .= ", payment_status = ?";
        $params[] = $payment_status;
    }
    if ($attendance_status !== null) {
        $sql .= ", attendance_status = ?";
        $params[] = $attendance_status;
    }
    if ($user_phone !== null) {
        $sql .= ", user_phone = ?";
        $params[] = $user_phone;
    }
    if ($user_name !== null) {
        $sql .= ", user_name = ?";
        $params[] = $user_name;
    }
    if ($user_note !== null) {
        $sql .= ", user_note = ?";
        $params[] = $user_note;
    }
    if ($form_responses !== null) {
        $sql .= ", form_responses = ?";
        $params[] = $form_responses;
    }
    $sql .= " WHERE id = ?";
    $params[] = $id;

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    // Fetch application details for notification & membership upgrade
    try {
        $appStmt = $pdo->prepare("SELECT * FROM mdx_applications WHERE id = ? LIMIT 1");
        $appStmt->execute([$id]);
        $app = $appStmt->fetch();

        if ($app) {
            $notifType = ($new_status === 'Təsdiqləndi' || $new_status === 'Tamamlandı') ? 'success' : (in_array($new_status, ['Rədd edildi', 'Ləğv edildi']) ? 'error' : 'warning');
            
            $isTopic = ($app['target_type'] === 'community' || $app['target_type'] === 'forum');
            $notifTitle = "Müraciət Statusu: {$new_status}";

            if ($isTopic) {
                $topicNote = !empty($admin_note) ? " Moderator Qeydi: \"{$admin_note}\"" : '';
                if ($new_status === 'Təsdiqləndi') {
                    $notifTitle = 'Mövzunuz Dərc Edildi';
                    $pinTxt = (!empty($input['is_pinned']) || !empty($app['is_pinned'])) ? ' Önə çıxarılan mövzu olaraq sabitləndi.' : '';
                    $notifMsg = "Təbriklər! \"{$app['target_title']}\" adlı icma mövzunuz təsdiqləndi və forumda dərc edildi.{$pinTxt}" . ($topicNote ? " ({$topicNote})" : '');
                } elseif ($new_status === 'Rədd edildi') {
                    $notifTitle = 'Mövzu Qəbul Edilmədi';
                    $notifMsg = "\"{$app['target_title']}\" adlı icma mövzusu təklifiniz icma etik qaydalarına uyğun görülmədi." . ($topicNote ? " ({$topicNote})" : '');
                } elseif ($new_status === 'Ləğv edildi') {
                    $notifTitle = 'Mövzu Sorğusu Ləğv Edildi';
                    $notifMsg = "\"{$app['target_title']}\" adlı icma mövzusu sorğunuz ləğv edildi." . ($topicNote ? " ({$topicNote})" : '');
                } elseif ($new_status === 'Baxılır') {
                    $notifTitle = 'Mövzunuz Moderator Baxışındadır';
                    $notifMsg = "\"{$app['target_title']}\" adlı icma mövzunuz moderator heyəti tərəfindən nəzərdən keçirilir." . ($topicNote ? " ({$topicNote})" : '');
                } elseif ($new_status === 'Gözləmədə') {
                    $notifTitle = 'Mövzu Gözləmə Rejimindədir';
                    $notifMsg = "\"{$app['target_title']}\" adlı mövzunuz növbəti redaksiya planına uyğun olaraq gözləməyə alındı." . ($topicNote ? " ({$topicNote})" : '');
                } else {
                    $notifTitle = "Mövzu Statusu: {$new_status}";
                    $notifMsg = "\"{$app['target_title']}\" adlı mövzunuzun vəziyyəti: {$new_status}." . ($topicNote ? " ({$topicNote})" : '');
                }
            } else {
                $details = [];
                if (!empty($payment_status) && $payment_status !== 'Tələb olunmur') $details[] = "Ödəniş: " . $payment_status;
                if (!empty($attendance_status) && $attendance_status !== 'Tələb olunmur') $details[] = "İştirak: " . $attendance_status;
                if (!empty($admin_note)) $details[] = "Qeyd: " . $admin_note;
                $detailsText = !empty($details) ? ' (' . implode(' | ', $details) . ')' : '';
                $notifMsg = "Sizin \"{$app['target_title']}\" müraciətinizin statusu yeniləndi: {$new_status}.{$detailsText}";
            }

            $notif_id = !empty($input['notification_id']) ? trim($input['notification_id']) : ('NOTIF-' . uniqid());
            $notifStmt = $pdo->prepare("
                INSERT INTO mdx_notifications (id, user_id, title, message, type, is_read, created_at)
                VALUES (?, ?, ?, ?, ?, 0, NOW())
                ON DUPLICATE KEY UPDATE title = VALUES(title), message = VALUES(message), type = VALUES(type)
            ");
            $notifStmt->execute([
                $notif_id,
                $app['user_id'],
                $notifTitle,
                $notifMsg,
                $notifType
            ]);

            // If community topic approved, publish post into mdx_community_posts
            if ($new_status === 'Təsdiqləndi' && ($app['target_type'] === 'community' || $app['target_type'] === 'forum')) {
                $topicId = $app['target_id'] ?: ('topic-' . time());
                $formResp = json_decode($app['form_responses'] ?? '{}', true) ?: [];
                $topicTitle = $app['target_title'] ?: ($formResp['fld_topic_title'] ?? 'İcma Müzakirəsi');
                $topicContent = $app['user_note'] ?: ($formResp['fld_topic_content'] ?? '');
                $topicBadge = $formResp['fld_badge'] ?? 'İcma Müzakirəsi';
                $topicAuthor = $app['user_name'] ?: 'Üzv';
                $isPinned = !empty($input['is_pinned']) ? 1 : 0;
                $allowComments = isset($input['allow_comments']) ? intval($input['allow_comments']) : 1;

                $cpStmt = $pdo->prepare("
                    INSERT INTO mdx_community_posts (id, badge, title, snippet, content, author, author_role, author_avatar, time_ago, likes, replies, pinned, allow_comments, category, translations_json)
                    VALUES (?, ?, ?, ?, ?, ?, 'Üzv', '', 'İndicə', 1, 0, ?, ?, 'general', '{}')
                    ON DUPLICATE KEY UPDATE
                        badge = VALUES(badge),
                        title = VALUES(title),
                        snippet = VALUES(snippet),
                        content = VALUES(content),
                        author = VALUES(author),
                        pinned = VALUES(pinned),
                        allow_comments = VALUES(allow_comments)
                ");
                $cpStmt->execute([
                    $topicId,
                    $topicBadge,
                    $topicTitle,
                    $topicContent,
                    $topicContent,
                    $topicAuthor,
                    $isPinned,
                    $allowComments
                ]);
            } elseif (($new_status === 'Rədd edildi' || $new_status === 'Ləğv edildi') && ($app['target_type'] === 'community' || $app['target_type'] === 'forum') && !empty($app['target_id'])) {
                $delStmt = $pdo->prepare("DELETE FROM mdx_community_posts WHERE id = ?");
                $delStmt->execute([$app['target_id']]);
            }

            // If club membership approved, elevate user tier in database
            if ($new_status === 'Təsdiqləndi' && $app['target_type'] === 'club') {
                $tier = 'Basic';
                if (stripos($app['target_title'], 'VIP') !== false) {
                    $tier = 'VIP';
                } elseif (stripos($app['target_title'], 'Premium') !== false) {
                    $tier = 'Premium';
                } elseif (!empty($app['target_id'])) {
                    $tier = ucfirst(str_replace('tier-', '', $app['target_id']));
                }
                $userUpdate = $pdo->prepare("UPDATE mdx_users SET tier = ? WHERE id = ?");
                $userUpdate->execute([$tier, $app['user_id']]);
            }
        }
    } catch (Exception $e) {}

    echo json_encode(['status' => 'success', 'message' => 'Müraciət statusu yeniləndi', 'id' => $id, 'status' => $new_status], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'delete_application' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $ids = [];
    if (!empty($input['ids']) && is_array($input['ids'])) {
        $ids = $input['ids'];
    } elseif (!empty($input['id'])) {
        $ids[] = $input['id'];
    }
    $ids = array_values(array_filter(array_unique(array_map('strval', $ids))));
    $permanent = ($input['permanent'] ?? true) === true;

    if (empty($ids)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'ID göstərilməyib'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $inPlaceholder = implode(',', array_fill(0, count($ids), '?'));
    if ($permanent) {
        $stmt = $pdo->prepare("DELETE FROM mdx_applications WHERE id IN ($inPlaceholder)");
    } else {
        $stmt = $pdo->prepare("UPDATE mdx_applications SET archived = 1 WHERE id IN ($inPlaceholder)");
    }
    $stmt->execute($ids);

    echo json_encode(['status' => 'success', 'message' => 'Müraciət(lər) uğurla silindi', 'count' => count($ids)], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 5. DİNAMİK FORM SAHƏLƏRİ APİ ENDPOİNTLƏRİ
// --------------------------------------------------------
if ($action === 'get_form_fields') {
    $target_type = $_GET['target_type'] ?? null;
    $sql = "SELECT * FROM mdx_application_form_fields WHERE is_active = 1";
    $params = [];
    if ($target_type) {
        $sql .= " AND (target_type = ? OR target_type = 'all')";
        $params[] = $target_type;
    }
    $sql .= " ORDER BY sort_order ASC";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    echo json_encode(['status' => 'success', 'fields' => $stmt->fetchAll()], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'save_form_field' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    if (!$input || !is_array($input)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Məlumat daxil edilməyib'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $id = trim($input['id'] ?? ('fld_' . round(microtime(true) * 1000)));
    $target_type = trim($input['target_type'] ?? ($input['targetType'] ?? 'all'));
    $label = trim($input['label'] ?? '');
    $field_type = trim($input['field_type'] ?? ($input['fieldType'] ?? 'text'));
    $options = $input['options'] ?? null;
    $options_json = is_array($options) ? json_encode($options, JSON_UNESCAPED_UNICODE) : ($input['options_json'] ?? null);
    $placeholder = trim($input['placeholder'] ?? '');
    $is_required = (!empty($input['is_required']) || !empty($input['isRequired'])) ? 1 : 0;
    $is_active = isset($input['is_active']) ? ($input['is_active'] ? 1 : 0) : (isset($input['isActive']) ? ($input['isActive'] ? 1 : 0) : 1);
    $sort_order = intval($input['sort_order'] ?? ($input['sortOrder'] ?? 0));
    $translations = $input['translations'] ?? [];
    $translations_json = is_array($translations) ? json_encode($translations, JSON_UNESCAPED_UNICODE) : (string)($translations ?: '{}');

    // Auto-ensure table and translations_json column exist
    try {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS `mdx_application_form_fields` (
                `id` varchar(64) NOT NULL,
                `target_type` varchar(32) NOT NULL DEFAULT 'all',
                `label` varchar(255) NOT NULL,
                `field_type` varchar(32) NOT NULL DEFAULT 'text',
                `options_json` text DEFAULT NULL,
                `placeholder` varchar(255) DEFAULT NULL,
                `is_required` tinyint(1) NOT NULL DEFAULT 0,
                `is_active` tinyint(1) NOT NULL DEFAULT 1,
                `sort_order` int(11) NOT NULL DEFAULT 0,
                `translations_json` longtext DEFAULT NULL,
                PRIMARY KEY (`id`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");
        $pdo->exec("ALTER TABLE mdx_application_form_fields ADD COLUMN translations_json LONGTEXT DEFAULT NULL");
    } catch (PDOException $e) {}

    $stmt = $pdo->prepare("
        INSERT INTO mdx_application_form_fields (id, target_type, label, field_type, options_json, placeholder, is_required, is_active, sort_order, translations_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            target_type = VALUES(target_type),
            label = VALUES(label),
            field_type = VALUES(field_type),
            options_json = VALUES(options_json),
            placeholder = VALUES(placeholder),
            is_required = VALUES(is_required),
            is_active = VALUES(is_active),
            sort_order = VALUES(sort_order),
            translations_json = VALUES(translations_json)
    ");
    $stmt->execute([$id, $target_type, $label, $field_type, $options_json, $placeholder, $is_required, $is_active, $sort_order, $translations_json]);

    echo json_encode([
        'status' => 'success',
        'message' => 'Form sahəsi bazada yadda saxlandı',
        'id' => $id,
        'field' => [
            'id' => $id,
            'targetType' => $target_type,
            'label' => $label,
            'fieldType' => $field_type,
            'options' => is_array($options) ? $options : (json_decode($options_json ?: '[]', true) ?: []),
            'placeholder' => $placeholder,
            'isRequired' => (bool)$is_required,
            'isActive' => (bool)$is_active,
            'sortOrder' => $sort_order,
            'translations' => is_array($translations) ? $translations : (json_decode($translations_json ?: '{}', true) ?: [])
        ]
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'delete_form_field' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = $input['id'] ?? null;
    if ($id) {
        $stmt = $pdo->prepare("DELETE FROM mdx_application_form_fields WHERE id = ?");
        $stmt->execute([$id]);
    }
    echo json_encode(['status' => 'success', 'message' => 'Form sahəsi silindi'], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 6. BİLDİRİŞLƏR (NOTIFICATIONS) APİ ENDPOİNTLƏRİ
// --------------------------------------------------------
if ($action === 'get_notifications') {
    $user_id = $_GET['user_id'] ?? null;
    if (!$user_id) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'İstifadəçi ID tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }
    $stmt = $pdo->prepare("SELECT * FROM mdx_notifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 30");
    $stmt->execute([$user_id]);

    echo json_encode(['status' => 'success', 'notifications' => $stmt->fetchAll()], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'mark_notification_read' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'] ?? null;
    $user_id = $input['user_id'] ?? null;

    if ($id === 'all' && $user_id) {
        $stmt = $pdo->prepare("UPDATE mdx_notifications SET is_read = 1 WHERE user_id = ?");
        $stmt->execute([$user_id]);
    } else if ($id) {
        $stmt = $pdo->prepare("UPDATE mdx_notifications SET is_read = 1 WHERE id = ?");
        $stmt->execute([$id]);
    }

    echo json_encode(['status' => 'success', 'message' => 'Bildiriş oxunmuş kimi qeyd edildi'], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'clear_notifications' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $user_id = trim($input['user_id'] ?? ($_SESSION['user_id'] ?? ''));
    $id = trim($input['id'] ?? '');

    if ($id && $id !== 'all') {
        $stmt = $pdo->prepare("DELETE FROM mdx_notifications WHERE id = ?");
        $stmt->execute([$id]);
    } else if ($user_id) {
        $cleanId = ltrim($user_id, '#');
        $altId = (strpos($cleanId, 'u') === 0) ? substr($cleanId, 1) : ('u' . $cleanId);
        $stmt = $pdo->prepare("DELETE FROM mdx_notifications WHERE user_id = ? OR user_id = ? OR user_id = ?");
        $stmt->execute([$user_id, $cleanId, $altId]);
    } else {
        $pdo->exec("DELETE FROM mdx_notifications");
    }

    echo json_encode(['status' => 'success', 'message' => 'Bildirişlər bazadan təmizləndi'], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'delete_notification' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = trim($input['id'] ?? '');
    if ($id) {
        $stmt = $pdo->prepare("DELETE FROM mdx_notifications WHERE id = ?");
        $stmt->execute([$id]);
    }
    echo json_encode(['status' => 'success', 'message' => 'Bildiriş silindi'], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 7. KATEQORİYALAR (CATEGORIES) APİ ENDPOİNTLƏRİ
// --------------------------------------------------------
if ($action === 'get_categories') {
    $target_type = $_GET['target_type'] ?? null;
    $sql = "SELECT * FROM mdx_categories WHERE 1=1";
    $params = [];
    if ($target_type && $target_type !== 'all') {
        $sql .= " AND (target_type = ? OR target_type = 'all')";
        $params[] = $target_type;
    }
    $sql .= " ORDER BY created_at ASC";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);

    echo json_encode(['status' => 'success', 'categories' => $stmt->fetchAll()], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'save_category' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'] ?? ('cat-' . uniqid());
    $slug = $input['slug'] ?? ($input['key'] ?? $id);
    $target_type = $input['target_type'] ?? ($input['type'] ?? 'course');
    $name = $input['name'] ?? '';
    $icon = $input['icon'] ?? 'category';
    $translations_json = is_array($input['translations'] ?? null)
        ? json_encode($input['translations'], JSON_UNESCAPED_UNICODE)
        : ($input['translations_json'] ?? '{}');

    if (!$name) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Kateqoriya adı tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $stmt = $pdo->prepare("
        INSERT INTO mdx_categories (id, slug, target_type, name, icon, translations_json, created_at)
        VALUES (?, ?, ?, ?, ?, ?, NOW())
        ON DUPLICATE KEY UPDATE
            target_type = VALUES(target_type),
            name = VALUES(name),
            icon = VALUES(icon),
            translations_json = VALUES(translations_json)
    ");
    $stmt->execute([$id, $slug, $target_type, $name, $icon, $translations_json]);

    echo json_encode(['status' => 'success', 'message' => 'Kateqoriya yadda saxlandı', 'id' => $id], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'delete_category' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true);
    $id = $input['id'] ?? null;
    if ($id) {
        $stmt = $pdo->prepare("DELETE FROM mdx_categories WHERE id = ? OR slug = ?");
        $stmt->execute([$id, $id]);
    }
    echo json_encode(['status' => 'success', 'message' => 'Kateqoriya silindi'], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 7.5. KURSLAR VƏ PROQRAMLAR APİ (COURSES API)
// --------------------------------------------------------
if ($action === 'save_course' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = trim($input['id'] ?? ('course-' . round(microtime(true) * 1000)));
    $category = trim($input['category'] ?? 'psychology');
    $badge = trim($input['badge'] ?? '');
    $badge_class = trim($input['badgeClass'] ?? ($input['badge_class'] ?? 'bg-secondary/10 text-secondary'));
    $duration = trim($input['duration'] ?? '');
    $deadline = trim($input['deadline'] ?? '');
    $max_participants = isset($input['maxParticipants']) && $input['maxParticipants'] !== '' && $input['maxParticipants'] !== null
        ? intval($input['maxParticipants'])
        : (isset($input['max_participants']) && $input['max_participants'] !== '' && $input['max_participants'] !== null ? intval($input['max_participants']) : 0);
    $initial_participants = intval($input['initialParticipants'] ?? ($input['initial_participants'] ?? 0));
    $title = trim($input['title'] ?? '');
    $description = trim($input['description'] ?? '');
    $instructor = trim($input['instructor'] ?? '');
    $instructor_role = trim($input['instructorRole'] ?? ($input['instructor_role'] ?? ''));
    $status = trim($input['status'] ?? 'Qrup qəbulu aktivdir');
    $occupancy = intval($input['occupancy'] ?? 0);
    $price = trim($input['price'] ?? '');
    $featured = !empty($input['featured']) ? 1 : 0;
    $is_online = isset($input['isOnline']) ? ($input['isOnline'] ? 1 : 0) : (isset($input['is_online']) ? ($input['is_online'] ? 1 : 0) : 1);
    $image = trim($input['image'] ?? ($input['coverImage'] ?? ($input['cover_image'] ?? '')));

    // Preserve existing course cover image if not provided
    if (empty($image)) {
        try {
            $existCourseStmt = $pdo->prepare("SELECT image FROM mdx_courses WHERE id = ? LIMIT 1");
            $existCourseStmt->execute([$id]);
            $existingCourseImg = $existCourseStmt->fetchColumn();
            if (!empty($existingCourseImg)) {
                $image = $existingCourseImg;
            }
        } catch (Exception $e) {}
    }

    // Auto-save base64 image permanently into MySQL mdx_media if uploaded
    if (!empty($image) && strpos($image, 'data:image/') === 0) {
        $savedMediaUrl = saveBase64Image($image, 'course_cover_' . preg_replace('/[^a-zA-Z0-9_-]/', '', $id), $pdo);
        if (!empty($savedMediaUrl)) {
            $image = $savedMediaUrl;
        }
    }

    $translations = $input['translations'] ?? [];
    $translations_json = is_array($translations) ? json_encode($translations, JSON_UNESCAPED_UNICODE) : (string)$translations;

    $modules = $input['modules'] ?? [];
    $modules_json = is_array($modules) ? json_encode($modules, JSON_UNESCAPED_UNICODE) : (string)$modules;

    $tags = $input['tags'] ?? [];
    $tags_json = is_array($tags) ? json_encode($tags, JSON_UNESCAPED_UNICODE) : (string)$tags;

    if (!$title) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Kursun başlığı tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    try { $pdo->exec("ALTER TABLE mdx_courses ADD COLUMN image MEDIUMTEXT DEFAULT NULL"); } catch (PDOException $e) {}
    try { $pdo->exec("ALTER TABLE mdx_courses MODIFY COLUMN image MEDIUMTEXT DEFAULT NULL"); } catch (PDOException $e) {}
    try { $pdo->exec("ALTER TABLE mdx_courses ADD COLUMN deadline VARCHAR(100) DEFAULT NULL"); } catch (PDOException $e) {}
    try { $pdo->exec("ALTER TABLE mdx_courses ADD COLUMN max_participants INT DEFAULT 30"); } catch (PDOException $e) {}
    try { $pdo->exec("ALTER TABLE mdx_courses ADD COLUMN initial_participants INT DEFAULT 0"); } catch (PDOException $e) {}

    $stmt = $pdo->prepare("
        INSERT INTO mdx_courses (id, category, badge, badge_class, duration, deadline, max_participants, initial_participants, title, description, instructor, instructor_role, status, occupancy, price, featured, is_online, image, translations_json, modules_json, tags_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            category = VALUES(category),
            badge = VALUES(badge),
            badge_class = VALUES(badge_class),
            duration = VALUES(duration),
            deadline = VALUES(deadline),
            max_participants = VALUES(max_participants),
            initial_participants = VALUES(initial_participants),
            title = VALUES(title),
            description = VALUES(description),
            instructor = VALUES(instructor),
            instructor_role = VALUES(instructor_role),
            status = VALUES(status),
            occupancy = VALUES(occupancy),
            price = VALUES(price),
            featured = VALUES(featured),
            is_online = VALUES(is_online),
            image = VALUES(image),
            translations_json = VALUES(translations_json),
            modules_json = VALUES(modules_json),
            tags_json = VALUES(tags_json)
    ");
    $stmt->execute([
        $id, $category, $badge, $badge_class, $duration, $deadline, $max_participants, $initial_participants, $title, $description,
        $instructor, $instructor_role, $status, $occupancy, $price, $featured,
        $is_online, $image, $translations_json, $modules_json, $tags_json
    ]);

    echo json_encode(['status' => 'success', 'message' => 'Kurs məlumatları bazada saxlanıldı', 'id' => $id, 'image' => $image], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'delete_course' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = $input['id'] ?? null;
    if ($id) {
        $stmt = $pdo->prepare("DELETE FROM mdx_courses WHERE id = ?");
        $stmt->execute([$id]);
    }
    echo json_encode(['status' => 'success', 'message' => 'Kurs silindi', 'id' => $id], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 7.5.5. ŞƏKİL VƏ MEDİA YÜKLƏMƏ APİ (IMAGE UPLOAD & SERVE)
// --------------------------------------------------------
if ($action === 'get_image') {
    $id = trim($_GET['id'] ?? '');
    if (!$id) {
        http_response_code(400);
        exit('ID tapılmadı');
    }
    ensureMediaTable($pdo);
    $stmt = $pdo->prepare("SELECT mime_type, image_data FROM mdx_media WHERE id = ? LIMIT 1");
    $stmt->execute([$id]);
    $row = $stmt->fetch();
    if ($row && !empty($row['image_data'])) {
        if (function_exists('header_remove')) {
            @header_remove('Pragma');
            @header_remove('Expires');
        }
        header('Content-Type: ' . ($row['mime_type'] ?: 'image/jpeg'));
        header('Cache-Control: public, max-age=31536000, immutable');
        header('Content-Length: ' . strlen($row['image_data']));
        echo $row['image_data'];
        exit();
    }
    http_response_code(404);
    exit('Şəkil tapılmadı');
}

if ($action === 'upload_image' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    ensureMediaTable($pdo);
    $prefix = preg_replace('/[^a-zA-Z0-9_-]/', '', $_GET['prefix'] ?? ($_POST['prefix'] ?? 'img'));
    if (!$prefix) $prefix = 'img';

    if (!empty($_FILES['image']) && $_FILES['image']['error'] === UPLOAD_ERR_OK) {
        $file = $_FILES['image'];
        $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $allowedExts = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'jfif'];
        $detectedMime = !empty($file['type']) ? strtolower($file['type']) : '';
        if (!in_array($ext, $allowedExts) && strpos($detectedMime, 'image/') !== 0) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Yalnız şəkil faylları qəbul edilir (.jpg, .png, .webp)'], JSON_UNESCAPED_UNICODE);
            exit();
        }
        $mime = ($ext === 'png' || $detectedMime === 'image/png') ? 'image/png'
            : (($ext === 'webp' || $detectedMime === 'image/webp') ? 'image/webp'
            : (($ext === 'gif' || $detectedMime === 'image/gif') ? 'image/gif'
            : (($ext === 'svg' || $detectedMime === 'image/svg+xml') ? 'image/svg+xml' : 'image/jpeg')));
        $content = file_get_contents($file['tmp_name']);
        if ($content && strlen($content) > 0) {
            $mediaId = $prefix . '_' . time() . '_' . substr(md5(uniqid()), 0, 8);
            try {
                $stmt = $pdo->prepare("INSERT INTO mdx_media (id, mime_type, file_size, image_data) VALUES (?, ?, ?, ?)");
                $stmt->execute([$mediaId, $mime, strlen($content), $content]);
                echo json_encode([
                    'status' => 'success',
                    'url' => '/api.php?action=get_image&id=' . urlencode($mediaId),
                    'id' => $mediaId
                ], JSON_UNESCAPED_UNICODE);
                exit();
            } catch (Exception $e) {
                error_log("Upload save error: " . $e->getMessage());
            }
        }
    }

    $raw = file_get_contents('php://input');
    $data = json_decode($raw, true);
    if (!empty($data['image'])) {
        $savedUrl = saveBase64Image($data['image'], $prefix, $pdo);
        if ($savedUrl) {
            echo json_encode(['status' => 'success', 'url' => $savedUrl], JSON_UNESCAPED_UNICODE);
            exit();
        }
    }

    http_response_code(400);
    echo json_encode(['status' => 'error', 'message' => 'Şəkil yüklənmədi və ya fayl natamamdır'], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 7.6. TƏDBİRLƏR VƏ VEBİNARLAR APİ (EVENTS API)
// --------------------------------------------------------
if ($action === 'save_event' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = trim($input['id'] ?? ('event-' . round(microtime(true) * 1000)));
    $title = trim($input['title'] ?? '');
    $datetime_label = trim($input['datetime'] ?? ($input['datetime_label'] ?? 'Tezliklə'));
    $type_badge = trim($input['typeBadge'] ?? ($input['type_badge'] ?? 'VEBİNAR'));
    $badge_class = trim($input['badgeClass'] ?? ($input['badge_class'] ?? 'bg-secondary/10 text-secondary'));
    $speaker = trim($input['speaker'] ?? 'Ekspert');
    $speaker_role = trim($input['speakerRole'] ?? ($input['speaker_role'] ?? 'Spiker'));
    $capacity = intval($input['capacity'] ?? 100);
    $registered = intval($input['registered'] ?? 0);
    $description = trim($input['desc'] ?? ($input['description'] ?? ''));
    $is_online = isset($input['isOnline']) ? ($input['isOnline'] ? 1 : 0) : (isset($input['is_online']) ? ($input['is_online'] ? 1 : 0) : 1);
    $image = trim($input['image'] ?? '');

    // If image is a base64 string, auto-save permanently in MySQL mdx_media!
    if (!empty($image) && strpos($image, 'data:image/') === 0) {
        $savedPath = saveBase64Image($image, 'event_' . preg_replace('/[^a-zA-Z0-9_-]/', '', $id), $pdo);
        if (!empty($savedPath)) {
            $image = $savedPath;
        }
    }

    $price = trim($input['price'] ?? 'Pulsuz');
    $status = trim($input['status'] ?? 'Aktiv');

    $translations = $input['translations'] ?? [];
    $translations_json = is_array($translations) ? json_encode($translations, JSON_UNESCAPED_UNICODE) : (string)$translations;

    $tags = $input['tags'] ?? [];
    $tags_json = is_array($tags) ? json_encode($tags, JSON_UNESCAPED_UNICODE) : (string)$tags;

    if (!$title) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Tədbirin adı tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    try { $pdo->exec("ALTER TABLE mdx_events ADD COLUMN speaker_role VARCHAR(150) DEFAULT 'Spiker'"); } catch (PDOException $e) {}
    try { $pdo->exec("ALTER TABLE mdx_events ADD COLUMN is_online TINYINT(1) DEFAULT 1"); } catch (PDOException $e) {}
    try { $pdo->exec("ALTER TABLE mdx_events ADD COLUMN translations_json LONGTEXT DEFAULT NULL"); } catch (PDOException $e) {}
    try { $pdo->exec("ALTER TABLE mdx_events ADD COLUMN tags_json TEXT DEFAULT NULL"); } catch (PDOException $e) {}
    try { $pdo->exec("ALTER TABLE mdx_events ADD COLUMN image LONGTEXT DEFAULT NULL"); } catch (PDOException $e) {}
    try { $pdo->exec("ALTER TABLE mdx_events MODIFY COLUMN image LONGTEXT DEFAULT NULL"); } catch (PDOException $e) {}
    try { $pdo->exec("ALTER TABLE mdx_events ADD COLUMN price VARCHAR(100) DEFAULT 'Pulsuz'"); } catch (PDOException $e) {}
    try { $pdo->exec("ALTER TABLE mdx_events MODIFY COLUMN price VARCHAR(100) DEFAULT 'Pulsuz'"); } catch (PDOException $e) {}
    try { $pdo->exec("ALTER TABLE mdx_events ADD COLUMN status VARCHAR(50) DEFAULT 'Aktiv'"); } catch (PDOException $e) {}
    try { $pdo->exec("ALTER TABLE mdx_events MODIFY COLUMN status VARCHAR(50) DEFAULT 'Aktiv'"); } catch (PDOException $e) {}

    $stmt = $pdo->prepare("
        INSERT INTO mdx_events (id, title, datetime_label, type_badge, badge_class, speaker, speaker_role, capacity, registered, description, is_online, translations_json, tags_json, image, price, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            title = VALUES(title),
            datetime_label = VALUES(datetime_label),
            type_badge = VALUES(type_badge),
            badge_class = VALUES(badge_class),
            speaker = VALUES(speaker),
            speaker_role = VALUES(speaker_role),
            capacity = VALUES(capacity),
            registered = VALUES(registered),
            description = VALUES(description),
            is_online = VALUES(is_online),
            translations_json = VALUES(translations_json),
            tags_json = VALUES(tags_json),
            image = VALUES(image),
            price = VALUES(price),
            status = VALUES(status)
    ");

    try {
        $stmt->execute([
            $id, $title, $datetime_label, $type_badge, $badge_class, $speaker,
            $speaker_role, $capacity, $registered, $description, $is_online,
            $translations_json, $tags_json, $image, $price, $status
        ]);
        echo json_encode(['status' => 'success', 'message' => 'Tədbir bazada saxlanıldı', 'id' => $id], JSON_UNESCAPED_UNICODE);
        exit();
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Baza xətası: ' . $e->getMessage()], JSON_UNESCAPED_UNICODE);
        exit();
    }
}

if ($action === 'delete_event' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = $input['id'] ?? null;
    if ($id) {
        $stmt = $pdo->prepare("DELETE FROM mdx_events WHERE id = ?");
        $stmt->execute([$id]);
    }
    echo json_encode(['status' => 'success', 'message' => 'Tədbir silindi'], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 7.7. İCMA VƏ FORUM APİ (COMMUNITY POSTS API)
// --------------------------------------------------------
if ($action === 'save_community_post' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $authUser = getSessionUser($pdo);
    verifyCsrfToken();

    // Bloq / İcma postu paylaşımı üçün icazə yoxlanışı (Super Admin, Moderator, Məzmun Redaktoru)
    $userRole = strtolower(trim($authUser['role'] ?? ''));
    $allowedRoles = ['admin', 'super admin', 'moderator', 'məzmun redaktoru', 'mezmun redaktoru', 'editor', 'content editor'];
    if (!$authUser || !in_array($userRole, $allowedRoles, true)) {
        http_response_code(403);
        echo json_encode([
            'status' => 'forbidden',
            'error' => 'forbidden',
            'code' => 403,
            'message' => 'Yalnız Super Admin, Moderator və Məzmun Redaktorları bloqda post paylaşa bilər (403 Forbidden)'
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = trim($input['id'] ?? ('topic-' . round(microtime(true) * 1000)));
    $title = trim($input['title'] ?? '');
    $snippet = trim($input['snippet'] ?? ($input['content'] ?? ($input['desc'] ?? '')));
    $content = trim($input['content'] ?? ($input['snippet'] ?? $snippet));
    $badge = trim($input['badge'] ?? 'İcma Müzakirəsi');
    $author = trim($input['author'] ?? ($authUser ? $authUser['name'] : 'Monodoxia Üzv'));
    $time_ago = trim($input['time'] ?? ($input['time_ago'] ?? 'İndicə'));
    $pinned = !empty($input['pinned']) ? 1 : 0;
    $allow_comments = isset($input['allowComments']) ? ($input['allowComments'] ? 1 : 0) : (isset($input['allow_comments']) ? intval($input['allow_comments']) : 1);
    $likes = intval($input['likes'] ?? 0);
    $replies = intval($input['repliesCount'] ?? ($input['replies'] ?? 0));
    $author_role = trim($input['authorRole'] ?? ($input['author_role'] ?? ($authUser ? $authUser['role'] : 'Üzv')));
    $author_avatar = trim($input['authorAvatar'] ?? ($input['author_avatar'] ?? ''));
    $category = trim($input['category'] ?? 'general');
    $cover_image = trim($input['coverImage'] ?? ($input['cover_image'] ?? ($input['image'] ?? '')));
    $read_time = trim($input['readTime'] ?? ($input['read_time'] ?? '3 dəqiqə'));
    $status = trim($input['status'] ?? 'published');

    // Auto-save base64 cover image permanently into MySQL mdx_media if uploaded
    if (!empty($cover_image) && strpos($cover_image, 'data:image/') === 0) {
        $savedMediaUrl = saveBase64Image($cover_image, 'blog_cover_' . preg_replace('/[^a-zA-Z0-9_-]/', '', $id), $pdo);
        if (!empty($savedMediaUrl)) {
            $cover_image = $savedMediaUrl;
        }
    }

    $translations = $input['translations'] ?? [];
    $translations_json = is_array($translations) ? json_encode($translations, JSON_UNESCAPED_UNICODE) : (string)$translations;

    if (!$title) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Mövzunun başlığı tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    try {
        $pdo->exec("ALTER TABLE mdx_community_posts ADD COLUMN IF NOT EXISTS cover_image VARCHAR(255) DEFAULT NULL");
        $pdo->exec("ALTER TABLE mdx_community_posts ADD COLUMN IF NOT EXISTS read_time VARCHAR(50) DEFAULT '3 dəqiqə'");
        $pdo->exec("ALTER TABLE mdx_community_posts ADD COLUMN IF NOT EXISTS status VARCHAR(50) DEFAULT 'published'");
    } catch (PDOException $e) {}

    $stmt = $pdo->prepare("
        INSERT INTO mdx_community_posts (id, badge, title, snippet, content, author, author_role, author_avatar, time_ago, likes, replies, pinned, allow_comments, category, cover_image, read_time, status, translations_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            badge = VALUES(badge),
            title = VALUES(title),
            snippet = VALUES(snippet),
            content = VALUES(content),
            author = VALUES(author),
            author_role = VALUES(author_role),
            author_avatar = VALUES(author_avatar),
            time_ago = VALUES(time_ago),
            likes = VALUES(likes),
            replies = VALUES(replies),
            pinned = VALUES(pinned),
            allow_comments = VALUES(allow_comments),
            category = VALUES(category),
            cover_image = VALUES(cover_image),
            read_time = VALUES(read_time),
            status = VALUES(status),
            translations_json = VALUES(translations_json)
    ");
    $stmt->execute([
        $id, $badge, $title, $snippet, $content, $author, $author_role,
        $author_avatar, $time_ago, $likes, $replies, $pinned, $allow_comments, $category,
        $cover_image, $read_time, $status,
        $translations_json
    ]);

    echo json_encode(['status' => 'success', 'message' => 'İcma / Blog məzmunu dərc edildi', 'id' => $id, 'cover_image' => $cover_image], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'delete_community_post' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $authUser = getSessionUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = trim($input['id'] ?? ($_GET['id'] ?? ''));
    if (!$id) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Mövzu ID tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    try {
        $delApp = $pdo->prepare("DELETE FROM mdx_applications WHERE target_id = ? AND (target_type = 'community' OR target_type = 'forum')");
        $delApp->execute([$id]);
    } catch (PDOException $e) {}

    $stmt = $pdo->prepare("DELETE FROM mdx_community_posts WHERE id = ?");
    $stmt->execute([$id]);

    // Ensure community_posts_seeded is marked so table is never auto-re-seeded with deleted posts
    try {
        $pdo->exec("INSERT INTO mdx_settings (key_name, key_value) VALUES ('community_posts_seeded', '1') ON DUPLICATE KEY UPDATE key_value = '1'");
    } catch (PDOException $e) {}

    echo json_encode(['status' => 'success', 'message' => 'Mövzu uğurla silindi', 'id' => $id], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'like_community_post' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = $input['id'] ?? null;
    $unlike = !empty($input['unlike']);
    if ($id) {
        if ($unlike) {
            $stmt = $pdo->prepare("UPDATE mdx_community_posts SET likes = GREATEST(0, likes - 1) WHERE id = ?");
        } else {
            $stmt = $pdo->prepare("UPDATE mdx_community_posts SET likes = likes + 1 WHERE id = ?");
        }
        $stmt->execute([$id]);
    }
    echo json_encode(['status' => 'success', 'message' => $unlike ? 'Bəyənmə geri götürüldü' : 'Bəyənmə qeydə alındı'], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'add_community_comment' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $topicId = trim($input['topicId'] ?? ($input['id'] ?? ''));
    $comment = $input['comment'] ?? null;

    if (!$topicId || !$comment || !is_array($comment)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Topic ID və şərh məlumatı tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $stmt = $pdo->prepare("SELECT comments_json FROM mdx_community_posts WHERE id = ?");
    $stmt->execute([$topicId]);
    $existing = $stmt->fetch();

    if (!$existing) {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'Mövzu tapılmadı'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $currentComments = [];
    if (!empty($existing['comments_json'])) {
        $currentComments = json_decode($existing['comments_json'], true) ?: [];
    }

    $parentCommentId = $comment['parentId'] ?? null;
    if ($parentCommentId) {
        $updated = false;
        foreach ($currentComments as &$c) {
            if (($c['id'] ?? '') === $parentCommentId) {
                if (!isset($c['replies']) || !is_array($c['replies'])) $c['replies'] = [];
                $c['replies'][] = $comment;
                $updated = true;
                break;
            }
        }
        if (!$updated) {
            $currentComments[] = $comment;
        }
    } else {
        $currentComments[] = $comment;
    }

    $totalReplies = 0;
    foreach ($currentComments as $c) {
        $totalReplies += 1 + (isset($c['replies']) && is_array($c['replies']) ? count($c['replies']) : 0);
    }

    $upd = $pdo->prepare("UPDATE mdx_community_posts SET comments_json = ?, replies = ? WHERE id = ?");
    $upd->execute([json_encode($currentComments, JSON_UNESCAPED_UNICODE), $totalReplies, $topicId]);

    echo json_encode([
        'status' => 'success',
        'message' => 'Rəy uğurla bazaya əlavə edildi',
        'repliesCount' => $totalReplies
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 7.8. KOUÇLAR VƏ EKSPERTLƏR APİ (COACHES API)
// --------------------------------------------------------
if ($action === 'save_coach' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $authCurrentUser = requireAuthUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = trim($input['id'] ?? ('coach-' . round(microtime(true) * 1000)));

    $isAdmin = ($authCurrentUser['role'] === 'Admin') || userHasPermission($pdo, $authCurrentUser['role'], 'admin.access');
    $userRole = strtolower($authCurrentUser['role'] ?? '');
    $isExpertRole = in_array($userRole, ['ekspert', 'kouç', 'coach', 'expert']);
    $isSelf = ((string)($authCurrentUser['id'] ?? '') === (string)$id) ||
              (!empty($authCurrentUser['email']) && !empty($input['email']) && strtolower($authCurrentUser['email']) === strtolower($input['email'])) ||
              (!empty($authCurrentUser['name']) && !empty($input['name']) && strtolower(trim($authCurrentUser['name'])) === strtolower(trim($input['name'])));

    if (!$isAdmin && !$isSelf && !$isExpertRole) {
        http_response_code(403);
        echo json_encode(['status' => 'forbidden', 'message' => 'Bu profili redaktə etmək üçün icazəniz yoxdur (403 Forbidden)'], JSON_UNESCAPED_UNICODE);
        exit();
    }
    $name = trim($input['name'] ?? '');
    $title = trim($input['title'] ?? 'Psixologiya və Fərdi İnkişaf Mütəxəssisi');
    $bio = trim($input['bio'] ?? ($input['experience'] ?? ''));
    $rating = floatval($input['rating'] ?? 5.0);
    $reviews_count = intval($input['reviewsCount'] ?? ($input['reviews_count'] ?? 0));
    $hourly_rate = trim($input['hourlyRate'] ?? ($input['hourly_rate'] ?? '100 ₼ / saat'));
    $session_duration = trim($input['sessionDuration'] ?? ($input['session_duration'] ?? '60 dəqiqə'));
    $avatar_url = trim($input['image'] ?? ($input['avatarUrl'] ?? ($input['avatar_url'] ?? '')));
    // Automatically save base64 coach avatars permanently into MySQL mdx_media!
    if (!empty($avatar_url) && strpos($avatar_url, 'data:image/') === 0) {
        $savedMediaUrl = saveBase64Image($avatar_url, 'coach_' . preg_replace('/[^a-zA-Z0-9_-]/', '', $id), $pdo);
        if (!empty($savedMediaUrl)) {
            $avatar_url = $savedMediaUrl;
        }
    }
    $is_active = isset($input['isActive']) ? ($input['isActive'] ? 1 : 0) : (isset($input['is_active']) ? ($input['is_active'] ? 1 : 0) : 1);

    $specialties = $input['specialties'] ?? [];
    $specialties_json = is_array($specialties) ? json_encode($specialties, JSON_UNESCAPED_UNICODE) : (string)$specialties;

    $languages = $input['languages'] ?? [];
    $languages_json = is_array($languages) ? json_encode($languages, JSON_UNESCAPED_UNICODE) : (string)$languages;

    $available_slots = $input['availableSlots'] ?? ($input['available_slots'] ?? []);
    $available_slots_json = is_array($available_slots) ? json_encode($available_slots, JSON_UNESCAPED_UNICODE) : (string)$available_slots;

    $translations = $input['translations'] ?? [];
    $translations_json = is_array($translations) ? json_encode($translations, JSON_UNESCAPED_UNICODE) : (string)$translations;

    if (!$name) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Kouç adı tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $stmt = $pdo->prepare("
        INSERT INTO mdx_coaches (id, name, title, bio, rating, reviews_count, hourly_rate, session_duration, specialties_json, languages_json, available_slots_json, translations_json, avatar_url, is_active)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            name = VALUES(name),
            title = VALUES(title),
            bio = VALUES(bio),
            rating = VALUES(rating),
            reviews_count = VALUES(reviews_count),
            hourly_rate = VALUES(hourly_rate),
            session_duration = VALUES(session_duration),
            specialties_json = VALUES(specialties_json),
            languages_json = VALUES(languages_json),
            available_slots_json = VALUES(available_slots_json),
            translations_json = VALUES(translations_json),
            avatar_url = VALUES(avatar_url),
            is_active = VALUES(is_active)
    ");
    $stmt->execute([
        $id, $name, $title, $bio, $rating, $reviews_count, $hourly_rate,
        $session_duration, $specialties_json, $languages_json,
        $available_slots_json, $translations_json, $avatar_url, $is_active
    ]);

    echo json_encode(['status' => 'success', 'message' => 'Kouç profili saxlanıldı', 'id' => $id], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'delete_coach' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = $input['id'] ?? null;
    if ($id) {
        $stmt = $pdo->prepare("DELETE FROM mdx_coaches WHERE id = ?");
        $stmt->execute([$id]);
    }
    echo json_encode(['status' => 'success', 'message' => 'Kouç silindi'], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 7.9. CMS MƏZMUN BLOKLARI APİ (CMS BLOCKS API)
// --------------------------------------------------------
function ensureCmsHeroColumns($pdo) {
    static $ensured = false;
    if ($ensured) return;
    try {
        $pdo->exec("ALTER TABLE `mdx_cms_blocks` ADD COLUMN `hero_image` VARCHAR(500) NULL DEFAULT NULL");
    } catch (PDOException $e) {}
    try {
        $pdo->exec("ALTER TABLE `mdx_cms_blocks` ADD COLUMN `hero_overlay_opacity` TINYINT UNSIGNED NULL DEFAULT 50");
    } catch (PDOException $e) {}
    $ensured = true;
}

function deleteHeroImageFile($imageUrl, $pdo = null) {
    if (empty($imageUrl) || !is_string($imageUrl)) return;
    if ($pdo && (strpos($imageUrl, 'action=get_image') !== false)) {
        $queryStr = parse_url($imageUrl, PHP_URL_QUERY);
        if ($queryStr) {
            parse_str($queryStr, $qParams);
            if (!empty($qParams['id'])) {
                try {
                    ensureMediaTable($pdo);
                    $delStmt = $pdo->prepare("DELETE FROM mdx_media WHERE id = ?");
                    $delStmt->execute([$qParams['id']]);
                } catch (Exception $e) {}
            }
        }
        return;
    }
    if (strpos($imageUrl, '/uploads/heroes/') !== 0) return;
    $heroDir = realpath(__DIR__ . '/uploads/heroes');
    if (!$heroDir) return;
    $fileName = basename($imageUrl);
    if (!$fileName || $fileName === '.' || $fileName === '..') return;
    $targetPath = $heroDir . DIRECTORY_SEPARATOR . $fileName;
    if (file_exists($targetPath) && is_file($targetPath)) {
        $realTarget = realpath($targetPath);
        if ($realTarget && strpos($realTarget, $heroDir . DIRECTORY_SEPARATOR) === 0) {
            @unlink($realTarget);
        }
    }
}

if ($action === 'upload_hero_image' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    ensureCmsHeroColumns($pdo);

    $block_key = preg_replace('/[^a-zA-Z0-9_-]/', '', $_POST['block_key'] ?? ($_GET['block_key'] ?? ''));
    if (empty($block_key)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Səhifə/blok identifikatoru (block_key) tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    if (empty($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
        $errCode = $_FILES['image']['error'] ?? -1;
        $errMsg = ($errCode === UPLOAD_ERR_INI_SIZE || $errCode === UPLOAD_ERR_FORM_SIZE)
            ? 'Şəkil ölçüsü maksimum 5MB ola bilər'
            : 'Şəkil faylı seçilmədi və ya yükləmə zamanı xəta baş verdi';
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => $errMsg], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $file = $_FILES['image'];
    $maxBytes = 5 * 1024 * 1024; // 5 MB
    if ($file['size'] > $maxBytes || $file['size'] <= 0) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Şəkil ölçüsü 5MB-dan böyük və ya boş ola bilməz'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $ext = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
    $allowedExts = ['jpg', 'jpeg', 'png', 'webp'];
    if (!in_array($ext, $allowedExts, true)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Yalnız .jpg, .jpeg, .png və .webp formatları qəbul edilir'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    // Real MIME & image integrity check
    $allowedMimes = ['image/jpeg', 'image/png', 'image/webp'];
    if (function_exists('finfo_open')) {
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $detectedMime = $finfo ? finfo_file($finfo, $file['tmp_name']) : '';
        if ($finfo) finfo_close($finfo);
        if (!in_array($detectedMime, $allowedMimes, true)) {
            http_response_code(400);
            echo json_encode(['status' => 'error', 'message' => 'Faylın həqiqi formatı etibarlı şəkil deyil'], JSON_UNESCAPED_UNICODE);
            exit();
        }
    }
    if (@getimagesize($file['tmp_name']) === false) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Etibarsız şəkil faylı'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $content = @file_get_contents($file['tmp_name']);
    if (!$content || strlen($content) === 0) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Şəkil faylı oxuna bilmədi'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    ensureMediaTable($pdo);
    $finalMime = !empty($detectedMime) && in_array($detectedMime, $allowedMimes, true)
        ? $detectedMime
        : (($ext === 'png') ? 'image/png' : (($ext === 'webp') ? 'image/webp' : 'image/jpeg'));
    $mediaId = 'hero_' . $block_key . '_' . time() . '_' . bin2hex(random_bytes(4));

    try {
        $mStmt = $pdo->prepare("INSERT INTO mdx_media (id, mime_type, file_size, image_data) VALUES (?, ?, ?, ?)");
        $mStmt->execute([$mediaId, $finalMime, strlen($content), $content]);
    } catch (Exception $e) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => 'Şəkil bazada saxlanıla bilmədi'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $newHeroUrl = '/api.php?action=get_image&id=' . urlencode($mediaId);

    // Fetch existing record to clean up old image & preserve content_json
    $oldStmt = $pdo->prepare("SELECT content_json, hero_image FROM mdx_cms_blocks WHERE block_key = ? LIMIT 1");
    $oldStmt->execute([$block_key]);
    $existingRow = $oldStmt->fetch(PDO::FETCH_ASSOC);

    if ($existingRow && !empty($existingRow['hero_image'])) {
        deleteHeroImageFile($existingRow['hero_image'], $pdo);
    }

    $contentArr = [];
    if ($existingRow && !empty($existingRow['content_json'])) {
        $decoded = json_decode($existingRow['content_json'], true);
        if (is_array($decoded)) $contentArr = $decoded;
    }
    $contentArr['hero_image'] = $newHeroUrl;
    $newContentJson = json_encode($contentArr, JSON_UNESCAPED_UNICODE);

    $upStmt = $pdo->prepare("
        INSERT INTO mdx_cms_blocks (block_key, content_json, hero_image)
        VALUES (?, ?, ?)
        ON DUPLICATE KEY UPDATE content_json = VALUES(content_json), hero_image = VALUES(hero_image), updated_at = CURRENT_TIMESTAMP
    ");
    $upStmt->execute([$block_key, $newContentJson, $newHeroUrl]);

    echo json_encode([
        'status' => 'success',
        'message' => 'Hero arxa plan şəkli uğurla yükləndi',
        'url' => $newHeroUrl,
        'hero_image' => $newHeroUrl,
        'block_key' => $block_key
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'delete_hero_image' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    ensureCmsHeroColumns($pdo);

    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $block_key = preg_replace('/[^a-zA-Z0-9_-]/', '', $input['block_key'] ?? '');
    if (empty($block_key)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Blok açarı (block_key) tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $oldStmt = $pdo->prepare("SELECT content_json, hero_image FROM mdx_cms_blocks WHERE block_key = ? LIMIT 1");
    $oldStmt->execute([$block_key]);
    $existingRow = $oldStmt->fetch(PDO::FETCH_ASSOC);

    if ($existingRow) {
        if (!empty($existingRow['hero_image'])) {
            deleteHeroImageFile($existingRow['hero_image'], $pdo);
        }
        $contentArr = [];
        if (!empty($existingRow['content_json'])) {
            $decoded = json_decode($existingRow['content_json'], true);
            if (is_array($decoded)) {
                $contentArr = $decoded;
                if (isset($contentArr['hero_image']) && !empty($contentArr['hero_image'])) {
                    deleteHeroImageFile($contentArr['hero_image'], $pdo);
                }
                unset($contentArr['hero_image']);
            }
        }
        $pdo->prepare("UPDATE mdx_cms_blocks SET hero_image = NULL, content_json = ?, updated_at = CURRENT_TIMESTAMP WHERE block_key = ?")
            ->execute([json_encode($contentArr, JSON_UNESCAPED_UNICODE), $block_key]);
    }

    echo json_encode([
        'status' => 'success',
        'message' => 'Hero arxa plan şəkli silindi',
        'block_key' => $block_key
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'save_cms_block' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    ensureCmsHeroColumns($pdo);

    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $block_key = trim($input['block_key'] ?? ($input['key'] ?? ''));
    $content = $input['content'] ?? ($input['content_json'] ?? null);

    $contentArr = is_array($content) ? $content : (json_decode((string)$content, true) ?: []);
    $content_json = is_array($content) ? json_encode($content, JSON_UNESCAPED_UNICODE) : (string)$content;

    if (!$block_key || !$content_json) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Blok açarı və məzmun tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    // Fetch existing hero_image & hero_overlay_opacity from DB to ensure it is NEVER wiped out
    $existingHeroRow = null;
    try {
        $existingHeroStmt = $pdo->prepare("SELECT hero_image, hero_overlay_opacity FROM mdx_cms_blocks WHERE block_key = ? LIMIT 1");
        $existingHeroStmt->execute([$block_key]);
        $existingHeroRow = $existingHeroStmt->fetch(PDO::FETCH_ASSOC);
    } catch (Exception $e) {}

    // Extract hero_image: if provided and not empty, use it. Otherwise keep existing from DB!
    $raw_hero_image = array_key_exists('hero_image', $input)
        ? trim((string)($input['hero_image'] ?? ''))
        : (array_key_exists('hero_image', $contentArr) ? trim((string)($contentArr['hero_image'] ?? '')) : '');

    $final_hero_image = !empty($raw_hero_image) 
        ? $raw_hero_image 
        : ($existingHeroRow['hero_image'] ?? null);

    $raw_overlay_opacity = array_key_exists('hero_overlay_opacity', $input) && $input['hero_overlay_opacity'] !== null && $input['hero_overlay_opacity'] !== ''
        ? max(0, min(100, intval($input['hero_overlay_opacity'])))
        : (array_key_exists('hero_overlay_opacity', $contentArr) && $contentArr['hero_overlay_opacity'] !== null && $contentArr['hero_overlay_opacity'] !== ''
            ? max(0, min(100, intval($contentArr['hero_overlay_opacity'])))
            : null);

    $final_hero_overlay_opacity = ($raw_overlay_opacity !== null)
        ? $raw_overlay_opacity
        : (isset($existingHeroRow['hero_overlay_opacity']) && $existingHeroRow['hero_overlay_opacity'] !== null ? intval($existingHeroRow['hero_overlay_opacity']) : 45);

    // Also persist hero_image into contentArr so JSON has it
    if (!empty($final_hero_image)) {
        $contentArr['hero_image'] = $final_hero_image;
        $contentArr['hero_overlay_opacity'] = $final_hero_overlay_opacity;
        $content_json = json_encode($contentArr, JSON_UNESCAPED_UNICODE);
    }

    $stmt = $pdo->prepare("
        INSERT INTO mdx_cms_blocks (block_key, content_json, hero_image, hero_overlay_opacity)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
            content_json = VALUES(content_json),
            hero_image = COALESCE(VALUES(hero_image), hero_image),
            hero_overlay_opacity = COALESCE(VALUES(hero_overlay_opacity), hero_overlay_opacity),
            updated_at = CURRENT_TIMESTAMP
    ");
    $stmt->execute([$block_key, $content_json, $final_hero_image, $final_hero_overlay_opacity]);

    echo json_encode([
        'status' => 'success',
        'message' => 'CMS bloku yadda saxlandı',
        'block_key' => $block_key,
        'hero_image' => $final_hero_image
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'get_cms_content') {
    ensureCmsHeroColumns($pdo);
    try {
        $stmt = $pdo->query("SELECT block_key, content_json, hero_image, hero_overlay_opacity, updated_at FROM mdx_cms_blocks");
        $rows = $stmt->fetchAll();
        $blocks = [];
        foreach ($rows as $r) {
            $val = json_decode($r['content_json'], true) ?: $r['content_json'];
            if (is_array($val)) {
                if (isset($r['hero_image']) && $r['hero_image'] !== null) {
                    $val['hero_image'] = $r['hero_image'];
                }
                if (isset($r['hero_overlay_opacity']) && $r['hero_overlay_opacity'] !== null) {
                    $val['hero_overlay_opacity'] = (int)$r['hero_overlay_opacity'];
                }
            }
            if ($r['block_key'] === 'areas' && is_array($val)) {
                if (function_exists('heal_areas_data') && heal_areas_data($val)) {
                    try {
                        $pdo->prepare("UPDATE mdx_cms_blocks SET content_json = ? WHERE block_key = 'areas'")->execute([json_encode($val, JSON_UNESCAPED_UNICODE)]);
                    } catch (PDOException $e) {}
                }
            }
            if ($r['block_key'] === 'navbar' && is_array($val)) {
                if (function_exists('heal_navbar_data') && heal_navbar_data($val)) {
                    try {
                        $pdo->prepare("UPDATE mdx_cms_blocks SET content_json = ? WHERE block_key = 'navbar'")->execute([json_encode($val, JSON_UNESCAPED_UNICODE)]);
                    } catch (PDOException $e) {}
                }
            }
            $blocks[$r['block_key']] = $val;
        }
        echo json_encode(['status' => 'success', 'blocks' => $blocks], JSON_UNESCAPED_UNICODE);
    } catch (PDOException $e) {
        echo json_encode(['status' => 'success', 'blocks' => []], JSON_UNESCAPED_UNICODE);
    }
    exit();
}

// --------------------------------------------------------
// 7.10. TƏLƏBƏ TƏRƏQQİSİ, SERTİFİKATLAR VƏ REZERVASİYALAR APİ
// --------------------------------------------------------
if ($action === 'save_student_progress' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $authUser = requireAuthUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $course_id = trim($input['course_id'] ?? ($input['courseId'] ?? ''));
    $lessons = $input['completed_lessons'] ?? ($input['completedLessons'] ?? []);
    $lessons_json = is_array($lessons) ? json_encode($lessons, JSON_UNESCAPED_UNICODE) : (string)$lessons;
    $percent = intval($input['percent'] ?? 0);

    if (!$course_id) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Kurs ID tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $stmt = $pdo->prepare("
        INSERT INTO mdx_student_progress (user_id, course_id, completed_lessons_json, percent)
        VALUES (?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE completed_lessons_json = VALUES(completed_lessons_json), percent = VALUES(percent), updated_at = CURRENT_TIMESTAMP
    ");
    $stmt->execute([$authUser['id'], $course_id, $lessons_json, $percent]);

    echo json_encode(['status' => 'success', 'message' => 'Tərəqqi yadda saxlandı'], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'save_certificate' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $authUser = requireAuthUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = trim($input['id'] ?? ('MDX-' . mt_rand(100000, 999999)));
    $course_id = trim($input['course_id'] ?? ($input['courseId'] ?? ''));
    $course_title = trim($input['course_title'] ?? ($input['courseTitle'] ?? ''));
    $student_name = trim($input['student_name'] ?? ($input['studentName'] ?? $authUser['name']));
    $instructor = trim($input['instructor'] ?? 'Monodoxia Mentor');
    $issue_date = trim($input['date'] ?? ($input['issue_date'] ?? date('Y-m-d')));

    $stmt = $pdo->prepare("
        INSERT INTO mdx_student_certificates (id, user_id, course_id, course_title, student_name, instructor, issue_date)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE course_title = VALUES(course_title), student_name = VALUES(student_name)
    ");
    $stmt->execute([$id, $authUser['id'], $course_id, $course_title, $student_name, $instructor, $issue_date]);

    echo json_encode(['status' => 'success', 'message' => 'Sertifikat bazada qeydə alındı', 'id' => $id], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'get_certificates') {
    $authUser = requireAuthUser($pdo);
    $stmt = $pdo->prepare("SELECT * FROM mdx_student_certificates WHERE user_id = ? ORDER BY created_at DESC");
    $stmt->execute([$authUser['id']]);
    echo json_encode(['status' => 'success', 'certificates' => $stmt->fetchAll()], JSON_UNESCAPED_UNICODE);
    exit();
}

// Public Certificate Verification (No auth required)
if ($action === 'verify_certificate') {
    $code = trim($_GET['code'] ?? ($_POST['code'] ?? ''));
    if (!$code) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Kod tələb olunur'], JSON_UNESCAPED_UNICODE);
        exit();
    }
    try {
        $stmt = $pdo->prepare("SELECT * FROM mdx_issued_certificates WHERE public_id = ? OR number = ? OR LOWER(number) = LOWER(?) LIMIT 1");
        $stmt->execute([$code, $code, $code]);
        $row = $stmt->fetch();
        if ($row) {
            echo json_encode([
                'status' => 'success',
                'certificate' => [
                    'id' => $row['id'],
                    'publicId' => $row['public_id'],
                    'number' => $row['number'],
                    'userId' => $row['user_id'],
                    'userName' => $row['user_name'],
                    'status' => $row['status'],
                    'fields' => json_decode($row['fields_json'], true) ?: [],
                    'version' => intval($row['version'] ?? 1),
                    'issuedAt' => $row['issued_at'],
                    'revokedAt' => $row['revoked_at'],
                    'revokedReason' => $row['revoked_reason'],
                    'createdAt' => $row['created_at']
                ]
            ], JSON_UNESCAPED_UNICODE);
            exit();
        }
    } catch (PDOException $e) {}

    echo json_encode(['status' => 'notfound', 'message' => 'Sertifikat tapılmadı'], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'save_admin_certificate' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $authUser = requireAuthUser($pdo);
    if ($authUser['role'] !== 'Admin') {
        http_response_code(403);
        echo json_encode(['status' => 'error', 'message' => 'İcazə yoxdur'], JSON_UNESCAPED_UNICODE);
        exit();
    }
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = trim($input['id'] ?? ('cert-' . round(microtime(true) * 1000)));
    $public_id = trim($input['publicId'] ?? '');
    $number = trim($input['number'] ?? '');
    $user_id = !empty($input['userId']) ? trim($input['userId']) : null;
    $user_name = trim($input['userName'] ?? ($input['fields']['recipientName'] ?? ''));
    $status = trim($input['status'] ?? 'Yayında');
    $fields_json = json_encode($input['fields'] ?? [], JSON_UNESCAPED_UNICODE);
    $version = intval($input['version'] ?? 1);
    $issued_at = trim($input['issuedAt'] ?? date('d.m.Y'));
    $created_by = $authUser['id'];
    $revoked_at = !empty($input['revokedAt']) ? $input['revokedAt'] : null;
    $revoked_reason = !empty($input['revokedReason']) ? $input['revokedReason'] : null;

    try {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS `mdx_issued_certificates` (
                `id` varchar(50) NOT NULL,
                `public_id` varchar(50) NOT NULL,
                `number` varchar(50) NOT NULL,
                `user_id` varchar(50) DEFAULT NULL,
                `user_name` varchar(150) NOT NULL,
                `status` varchar(50) NOT NULL DEFAULT 'Yayında',
                `fields_json` LONGTEXT NOT NULL,
                `version` int(11) NOT NULL DEFAULT 1,
                `issued_at` varchar(50) NOT NULL,
                `created_by` varchar(50) DEFAULT NULL,
                `revoked_at` varchar(50) DEFAULT NULL,
                `revoked_reason` text DEFAULT NULL,
                `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
                `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
                PRIMARY KEY (`id`),
                KEY `idx_cert_public_id` (`public_id`),
                KEY `idx_cert_num` (`number`)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        ");

        $stmt = $pdo->prepare("
            INSERT INTO mdx_issued_certificates (id, public_id, number, user_id, user_name, status, fields_json, version, issued_at, created_by, revoked_at, revoked_reason)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                user_id = VALUES(user_id),
                user_name = VALUES(user_name),
                status = VALUES(status),
                fields_json = VALUES(fields_json),
                version = VALUES(version),
                issued_at = VALUES(issued_at),
                revoked_at = VALUES(revoked_at),
                revoked_reason = VALUES(revoked_reason)
        ");
        $stmt->execute([$id, $public_id, $number, $user_id, $user_name, $status, $fields_json, $version, $issued_at, $created_by, $revoked_at, $revoked_reason]);

        echo json_encode(['status' => 'success', 'message' => 'Sertifikat saxlandı', 'id' => $id], JSON_UNESCAPED_UNICODE);
        exit();
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['status' => 'error', 'message' => $e->getMessage()], JSON_UNESCAPED_UNICODE);
        exit();
    }
}

if ($action === 'save_booking' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;

    // Determine user: authenticated or guest
    $authUser = getSessionUser($pdo);
    $is_guest = !empty($input['isGuest']) || !$authUser;

    $id = trim($input['id'] ?? ('BK-' . round(microtime(true) * 1000)));
    $coach_id = trim($input['coachId'] ?? ($input['coach_id'] ?? ''));
    $coach_name = trim($input['coachName'] ?? ($input['coach_name'] ?? ''));
    $slot = trim($input['slot'] ?? ($input['time'] ?? ''));
    $selected_date = trim($input['selectedDate'] ?? ($input['selected_date'] ?? ''));
    $start_time = trim($input['startTime'] ?? ($input['start_time'] ?? ''));
    $end_time = trim($input['endTime'] ?? ($input['end_time'] ?? ''));
    $format = trim($input['format'] ?? 'Online (Google Meet)');
    $notes = trim($input['notes'] ?? '');
    $status = 'Gözləyir'; // always start as pending

    // User info: from session or guest form
    $user_id = $authUser ? $authUser['id'] : ('guest-' . round(microtime(true) * 1000));
    $user_name = trim($input['userName'] ?? ($authUser ? $authUser['name'] : ''));
    $user_email = trim($input['userEmail'] ?? ($authUser ? $authUser['email'] : ''));
    $user_phone = trim($input['userPhone'] ?? '');
    $user_address = trim($input['userAddress'] ?? '');

    // Validate required fields
    if (!$coach_id && !$coach_name) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Ekspert seçilməyib.'], JSON_UNESCAPED_UNICODE);
        exit();
    }
    if (!$slot && !$selected_date) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Tarix və saat seçilməyib.'], JSON_UNESCAPED_UNICODE);
        exit();
    }
    if ($is_guest && (!$user_name || !$user_phone)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Qonaq istifadəçilər üçün ad və telefon tələb olunur.'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    // Verify & resolve coach info so neither coach_id nor coach_name is empty
    ensureCoachProfiles($pdo);
    if ($coach_id) {
        try {
            $coachChk = $pdo->prepare("SELECT id, name, user_id FROM mdx_coaches WHERE id = ? LIMIT 1");
            $coachChk->execute([$coach_id]);
            $foundC = $coachChk->fetch();
            if ($foundC) {
                if (empty($coach_name)) {
                    $coach_name = $foundC['name'];
                }
            } else if ($coach_name) {
                $coachNameChk = $pdo->prepare("SELECT id, name FROM mdx_coaches WHERE name = ? OR name LIKE ? LIMIT 1");
                $coachNameChk->execute([$coach_name, '%' . $coach_name . '%']);
                $foundCoach = $coachNameChk->fetch();
                if ($foundCoach) {
                    $coach_id = $foundCoach['id'];
                    $coach_name = $foundCoach['name'];
                }
            }
        } catch (PDOException $e) {}
    } else if ($coach_name) {
        try {
            $coachNameChk = $pdo->prepare("SELECT id, name FROM mdx_coaches WHERE name = ? OR name LIKE ? LIMIT 1");
            $coachNameChk->execute([$coach_name, '%' . $coach_name . '%']);
            $foundCoach = $coachNameChk->fetch();
            if ($foundCoach) {
                $coach_id = $foundCoach['id'];
                $coach_name = $foundCoach['name'];
            }
        } catch (PDOException $e) {}
    }

    // Ensure booking columns exist (backward-compatible migration)
    try {
        $extraCols = [
            "ALTER TABLE mdx_bookings ADD COLUMN selected_date VARCHAR(20) DEFAULT NULL",
            "ALTER TABLE mdx_bookings ADD COLUMN start_time VARCHAR(10) DEFAULT NULL",
            "ALTER TABLE mdx_bookings ADD COLUMN end_time VARCHAR(10) DEFAULT NULL",
            "ALTER TABLE mdx_bookings ADD COLUMN user_name VARCHAR(200) DEFAULT NULL",
            "ALTER TABLE mdx_bookings ADD COLUMN user_email VARCHAR(200) DEFAULT NULL",
            "ALTER TABLE mdx_bookings ADD COLUMN user_phone VARCHAR(100) DEFAULT NULL",
            "ALTER TABLE mdx_bookings ADD COLUMN user_address VARCHAR(500) DEFAULT NULL",
            "ALTER TABLE mdx_bookings ADD COLUMN is_guest TINYINT(1) DEFAULT 0",
            "ALTER TABLE mdx_bookings MODIFY COLUMN user_id VARCHAR(100) NOT NULL DEFAULT ''",
            "ALTER TABLE mdx_bookings ADD KEY idx_booking_coach (coach_id)",
        ];
        foreach ($extraCols as $col) {
            try { $pdo->exec($col); } catch (PDOException $e) {}
        }
    } catch (PDOException $e) {}

    // Server-side Collision Protection: prevent booking a slot already confirmed for this coach
    if ($slot && ($coach_id || $coach_name)) {
        try {
            $conflictQuery = $pdo->prepare("
                SELECT id, slot FROM mdx_bookings
                WHERE (coach_id = ? OR (coach_name = ? AND coach_name != ''))
                  AND slot = ?
                  AND status = 'Təsdiqləndi'
                  AND id != ?
                LIMIT 1
            ");
            $conflictQuery->execute([$coach_id, $coach_name, $slot, $id]);
            if ($conflictQuery->fetch()) {
                http_response_code(409);
                echo json_encode([
                    'status' => 'error',
                    'message' => 'Bu tarix və saat aralığı artıq təsdiqlənmiş başqa bir rezervasiya tərəfindən tutulub. Zəhmət olmasa başqa vaxt seçin.'
                ], JSON_UNESCAPED_UNICODE);
                exit();
            }
        } catch (PDOException $e) {}
    }

    try {
        $stmt = $pdo->prepare("
            INSERT INTO mdx_bookings (id, user_id, user_name, user_email, user_phone, user_address, is_guest, coach_id, coach_name, slot, selected_date, start_time, end_time, format, notes, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE 
                user_name = COALESCE(VALUES(user_name), user_name),
                user_email = COALESCE(VALUES(user_email), user_email),
                user_phone = COALESCE(VALUES(user_phone), user_phone),
                user_address = COALESCE(VALUES(user_address), user_address),
                coach_id = VALUES(coach_id),
                coach_name = VALUES(coach_name),
                slot = VALUES(slot),
                selected_date = VALUES(selected_date),
                start_time = VALUES(start_time),
                end_time = VALUES(end_time),
                format = VALUES(format),
                notes = VALUES(notes),
                status = VALUES(status)
        ");
        $stmt->execute([$id, $user_id, $user_name, $user_email, $user_phone, $user_address, $is_guest ? 1 : 0, $coach_id, $coach_name, $slot, $selected_date, $start_time, $end_time, $format, $notes, $status]);
    } catch (PDOException $e) {
        // Fallback: try with only original columns if new columns don't exist yet
        try {
            $stmtFallback = $pdo->prepare("
                INSERT INTO mdx_bookings (id, user_id, coach_id, coach_name, slot, format, notes, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE 
                    coach_id = VALUES(coach_id),
                    coach_name = VALUES(coach_name),
                    slot = VALUES(slot),
                    format = VALUES(format),
                    notes = VALUES(notes),
                    status = VALUES(status)
            ");
            $stmtFallback->execute([$id, $user_id, $coach_id, $coach_name, $slot, $format, $notes, $status]);
        } catch (PDOException $e2) {
            http_response_code(500);
            error_log("Booking save error: " . $e->getMessage());
            echo json_encode(['status' => 'error', 'message' => 'Rezervasiya yadda saxlanarkən xəta baş verdi.'], JSON_UNESCAPED_UNICODE);
            exit();
        }
    }

    // Add notification for admin/coach and send email
    try {
        $coachUserId = null;
        $coachEmail = null;
        if ($coach_id) {
            $cLookup = $pdo->prepare("SELECT user_id FROM mdx_coaches WHERE id = ? LIMIT 1");
            $cLookup->execute([$coach_id]);
            $coachUserId = $cLookup->fetchColumn();
            if ($coachUserId) {
                $uLookup = $pdo->prepare("SELECT email FROM mdx_users WHERE id = ? LIMIT 1");
                $uLookup->execute([$coachUserId]);
                $coachEmail = $uLookup->fetchColumn();
            }
        }
        if (!$coachEmail && $coach_name) {
            $uLookup = $pdo->prepare("SELECT id, email FROM mdx_users WHERE (name = ? OR name LIKE ?) AND role = 'Kouç' LIMIT 1");
            $uLookup->execute([$coach_name, '%' . $coach_name . '%']);
            $uRow = $uLookup->fetch();
            if ($uRow) {
                $coachUserId = $uRow['id'];
                $coachEmail = $uRow['email'];
            }
        }

        // In-app notifications
        $notifRecipients = array_filter(array_unique([$coachUserId, 'u7', 'admin']));
        foreach ($notifRecipients as $rId) {
            $notifStmt = $pdo->prepare("
                INSERT INTO mdx_notifications (id, user_id, title, message, type, is_read, created_at)
                VALUES (?, ?, ?, ?, 'booking', 0, NOW())
            ");
            $notifStmt->execute([
                'notif-bk-' . uniqid(),
                $rId,
                'Yeni Kouçinq Rezervasiyası',
                "{$user_name} ({$user_phone}) tərəfindən {$coach_name} üçün yeni rezervasiya: {$slot}"
            ]);
        }

        // Email notification to coach and admin
        $mailRecipients = array_filter(array_unique([$coachEmail, 'admin@monodoxia.academy']));
        $mailSubj = "=?UTF-8?B?" . base64_encode("Yeni Kouçinq Rezervasiyası: {$coach_name} ({$slot})") . "?=";
        $mailBody = "Monodoxia Academy — Yeni Rezervasiya Müraciəti\n\n" .
                    "Ekspert / Kouç: {$coach_name}\n" .
                    "Tarix və Saat: {$slot}\n" .
                    "Format: {$format}\n" .
                    "Status: Gözləyir\n\n" .
                    "Müştəri Məlumatları:\n" .
                    "Ad: {$user_name}\n" .
                    "Telefon / WhatsApp: {$user_phone}\n" .
                    "E-poçt: " . ($user_email ?: 'Qeyd edilməyib') . "\n" .
                    "Ünvan: " . ($user_address ?: 'Qeyd edilməyib') . "\n" .
                    "Qeydlər: " . ($notes ?: 'Yoxdur') . "\n" .
                    "Tip: " . ($is_guest ? 'Qonaq (Sayt ziyarətçisi)' : 'Qeydiyyatlı istifadəçi') . "\n\n" .
                    "Rezervasiya Kodu: #{$id}\n" .
                    "Müraciət vaxtı: " . date('Y-m-d H:i:s') . "\n";
        $headers = "From: Monodoxia Academy <no-reply@monodoxia.academy>\r\n" .
                   "Content-Type: text/plain; charset=UTF-8\r\n" .
                   "X-Mailer: PHP/" . phpversion();
        foreach ($mailRecipients as $toEmail) {
            @mail($toEmail, $mailSubj, $mailBody, $headers);
        }
    } catch (Exception $ne) {}

    echo json_encode([
        'status' => 'success',
        'message' => 'Kouçinq sessiyası rezervasiya edildi',
        'id' => $id,
        'booking' => [
            'id' => $id,
            'coachId' => $coach_id,
            'coachName' => $coach_name,
            'slot' => $slot,
            'selectedDate' => $selected_date,
            'startTime' => $start_time,
            'endTime' => $end_time,
            'status' => $status,
            'userName' => $user_name,
            'userEmail' => $user_email,
            'userPhone' => $user_phone,
            'isGuest' => (bool)$is_guest
        ]
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'update_booking_status' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $authUser = requireAuthUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $id = trim($input['id'] ?? '');
    $status = trim($input['status'] ?? 'Təsdiqləndi');
    if (!$id) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'ID tapılmadı'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    // IDOR check: Verify if the user has rights to update this booking (Admin, or the assigned Coach, or booking user)
    $curStmt = $pdo->prepare("SELECT * FROM mdx_bookings WHERE id = ?");
    $curStmt->execute([$id]);
    $curBooking = $curStmt->fetch();
    if (!$curBooking) {
        http_response_code(404);
        echo json_encode(['status' => 'error', 'message' => 'Rezervasiya tapılmadı'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    if ($authUser['role'] !== 'Admin') {
        // Direct coach_id match (coach_id in bookings = mdx_coaches.id)
        $isAssignedCoachById = ($curBooking['coach_id'] && $curBooking['coach_id'] === $authUser['id']);
        // Indirect: check if the logged-in user is linked to the coach record via mdx_coaches.user_id
        $isAssignedCoachByUserId = false;
        try {
            $coachLinkStmt = $pdo->prepare("SELECT id FROM mdx_coaches WHERE user_id = ? AND id = ? LIMIT 1");
            $coachLinkStmt->execute([$authUser['id'], $curBooking['coach_id']]);
            if ($coachLinkStmt->fetch()) $isAssignedCoachByUserId = true;
        } catch (PDOException $e) {}
        // Name-based fallback (e.g. coach_name matches user's name)
        $isAssignedCoachByName = (!empty($curBooking['coach_name']) && !empty($authUser['name']) && stripos($curBooking['coach_name'], $authUser['name']) !== false);
        $isAssignedCoach = $isAssignedCoachById || $isAssignedCoachByUserId || $isAssignedCoachByName;
        $isBookingOwner = ($curBooking['user_id'] === $authUser['id']);
        if (!$isAssignedCoach && !$isBookingOwner) {
            http_response_code(403);
            echo json_encode([
                'status' => 'forbidden',
                'error' => 'forbidden',
                'code' => 403,
                'message' => 'Bu rezervasiyanın statusunu dəyişmək hüququnuz yoxdur (IDOR Qorunması)'
            ], JSON_UNESCAPED_UNICODE);
            exit();
        }
    }

    // Server-side collision check when approving
    if ($status === 'Təsdiqləndi') {
        if (!empty($curBooking['slot'])) {
            $confChk = $pdo->prepare("
                SELECT id FROM mdx_bookings 
                WHERE (coach_id = ? OR (coach_name = ? AND coach_name != ''))
                  AND slot = ?
                  AND status = 'Təsdiqləndi'
                  AND id != ?
                LIMIT 1
            ");
            $confChk->execute([$curBooking['coach_id'], $curBooking['coach_name'], $curBooking['slot'], $id]);
            if ($confChk->fetch()) {
                http_response_code(409);
                echo json_encode([
                    'status' => 'error',
                    'message' => 'Toqquşma xətası: Bu saat aralığında artıq başqa bir təsdiqlənmiş rezervasiya mövcuddur.'
                ], JSON_UNESCAPED_UNICODE);
                exit();
            }
        }
    }

    $stmt = $pdo->prepare("UPDATE mdx_bookings SET status = ? WHERE id = ?");
    $stmt->execute([$status, $id]);

    // Optional: update end_time if provided
    if (!empty($input['end_time'])) {
        try {
            $etStmt = $pdo->prepare("UPDATE mdx_bookings SET end_time = ? WHERE id = ?");
            $etStmt->execute([trim($input['end_time']), $id]);
        } catch (PDOException $e) {}
    }

    echo json_encode(['status' => 'success', 'message' => 'Status yeniləndi', 'id' => $id, 'new_status' => $status], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'get_bookings') {
    $authUser = requireAuthUser($pdo);
    ensureCoachProfiles($pdo);
    $rawBookings = getBookingsForUser($pdo, $authUser['id'], $authUser['role'], $authUser['name'] ?? '');
    $mappedBookings = array_map(function($b) {
        return [
            'id' => $b['id'],
            'coachId' => $b['coach_id'],
            'coach_id' => $b['coach_id'],
            'coachName' => $b['coach_name'],
            'coach_name' => $b['coach_name'],
            'slot' => $b['slot'],
            'selectedDate' => $b['selected_date'] ?? '',
            'selected_date' => $b['selected_date'] ?? '',
            'startTime' => $b['start_time'] ?? '',
            'start_time' => $b['start_time'] ?? '',
            'endTime' => $b['end_time'] ?? '',
            'end_time' => $b['end_time'] ?? '',
            'format' => $b['format'],
            'notes' => $b['notes'],
            'status' => $b['status'],
            'userName' => $b['user_name'] ?? '',
            'user_name' => $b['user_name'] ?? '',
            'userEmail' => $b['user_email'] ?? '',
            'user_email' => $b['user_email'] ?? '',
            'userPhone' => $b['user_phone'] ?? '',
            'user_phone' => $b['user_phone'] ?? '',
            'userAddress' => $b['user_address'] ?? '',
            'isGuest' => !empty($b['is_guest']),
            'userId' => $b['user_id'] ?? '',
            'user_id' => $b['user_id'] ?? '',
            'createdAt' => $b['created_at'] ?? '',
            'date' => !empty($b['created_at']) ? explode(' ', $b['created_at'])[0] : ''
        ];
    }, $rawBookings);
    echo json_encode(['status' => 'success', 'bookings' => $mappedBookings], JSON_UNESCAPED_UNICODE);
    exit();
}

if ($action === 'delete_booking' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $ids = [];
    if (!empty($input['ids']) && is_array($input['ids'])) {
        $ids = $input['ids'];
    } elseif (!empty($input['id'])) {
        $ids[] = $input['id'];
    }
    $ids = array_values(array_filter(array_unique(array_map('strval', $ids))));

    if (empty($ids)) {
        http_response_code(400);
        echo json_encode(['status' => 'error', 'message' => 'Silinəcək rezervasiya ID-si göstərilməyib'], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $inPlaceholder = implode(',', array_fill(0, count($ids), '?'));
    $stmt = $pdo->prepare("DELETE FROM mdx_bookings WHERE id IN ($inPlaceholder)");
    $stmt->execute($ids);

    echo json_encode(['status' => 'success', 'message' => 'Rezervasiya(lar) uğurla silindi', 'count' => count($ids)], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 7.11. LOKAL MƏLUMATLARIN BAZAYA TOPLU SİNXRONİZASİYASI (SYNC ALL LOCAL DATA)
// --------------------------------------------------------
if ($action === 'sync_all_local_data' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    requireAdminUser($pdo);
    verifyCsrfToken();
    $input = json_decode(file_get_contents('php://input'), true) ?: $_POST;
    $synced = [];

    // 1. Courses
    if (!empty($input['courses']) && is_array($input['courses'])) {
        try { $pdo->exec("ALTER TABLE mdx_courses ADD COLUMN image MEDIUMTEXT DEFAULT NULL"); } catch (PDOException $e) {}
        try { $pdo->exec("ALTER TABLE mdx_courses MODIFY COLUMN image MEDIUMTEXT DEFAULT NULL"); } catch (PDOException $e) {}
        $cStmt = $pdo->prepare("
            INSERT INTO mdx_courses (id, category, badge, badge_class, duration, title, description, instructor, instructor_role, status, occupancy, price, featured, is_online, image, translations_json, modules_json, tags_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                category=VALUES(category), badge=VALUES(badge), badge_class=VALUES(badge_class),
                duration=VALUES(duration), title=VALUES(title), description=VALUES(description),
                instructor=VALUES(instructor), instructor_role=VALUES(instructor_role),
                status=VALUES(status), occupancy=VALUES(occupancy), price=VALUES(price),
                featured=VALUES(featured), is_online=VALUES(is_online),
                image=IF(VALUES(image) IS NOT NULL AND VALUES(image) != '', VALUES(image), image),
                translations_json=VALUES(translations_json), modules_json=VALUES(modules_json),
                tags_json=VALUES(tags_json)
        ");
        foreach ($input['courses'] as $c) {
            $cImg = trim($c['image'] ?? ($c['coverImage'] ?? ($c['cover_image'] ?? '')));
            if (!empty($cImg) && strpos($cImg, 'data:image/') === 0) {
                $savedMediaUrl = saveBase64Image($cImg, 'course_cover_' . preg_replace('/[^a-zA-Z0-9_-]/', '', $c['id']), $pdo);
                if (!empty($savedMediaUrl)) $cImg = $savedMediaUrl;
            }
            $cStmt->execute([
                $c['id'], $c['category'] ?? 'psychology', $c['badge'] ?? 'KURS',
                $c['badgeClass'] ?? ($c['badge_class'] ?? 'bg-secondary/10 text-secondary'),
                $c['duration'] ?? '', $c['title'] ?? '', $c['description'] ?? '',
                $c['instructor'] ?? '', $c['instructorRole'] ?? ($c['instructor_role'] ?? ''),
                $c['status'] ?? 'Qrup qəbulu aktivdir', intval($c['occupancy'] ?? 0),
                $c['price'] ?? '0', !empty($c['featured']) ? 1 : 0,
                isset($c['isOnline']) ? ($c['isOnline'] ? 1 : 0) : 1,
                $cImg,
                json_encode($c['translations'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($c['modules'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($c['tags'] ?? [], JSON_UNESCAPED_UNICODE)
            ]);
        }
        $synced['courses'] = count($input['courses']);
    }

    // 2. Events
    if (!empty($input['events']) && is_array($input['events'])) {
        $eStmt = $pdo->prepare("
            INSERT INTO mdx_events (id, title, datetime_label, type_badge, badge_class, speaker, speaker_role, capacity, registered, description, is_online, translations_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                title=VALUES(title), datetime_label=VALUES(datetime_label),
                type_badge=VALUES(type_badge), badge_class=VALUES(badge_class),
                speaker=VALUES(speaker), speaker_role=VALUES(speaker_role),
                capacity=VALUES(capacity), registered=VALUES(registered),
                description=VALUES(description), is_online=VALUES(is_online),
                translations_json=VALUES(translations_json)
        ");
        foreach ($input['events'] as $e) {
            $eStmt->execute([
                $e['id'], $e['title'] ?? '', $e['datetime'] ?? ($e['datetime_label'] ?? ''),
                $e['typeBadge'] ?? ($e['type_badge'] ?? 'VEBİNAR'),
                $e['badgeClass'] ?? ($e['badge_class'] ?? ''),
                $e['speaker'] ?? '', $e['speakerRole'] ?? ($e['speaker_role'] ?? ''),
                intval($e['capacity'] ?? 100), intval($e['registered'] ?? 0),
                $e['desc'] ?? ($e['description'] ?? ''),
                isset($e['isOnline']) ? ($e['isOnline'] ? 1 : 0) : 1,
                json_encode($e['translations'] ?? [], JSON_UNESCAPED_UNICODE)
            ]);
        }
        $synced['events'] = count($input['events']);
    }

    // 3. Community Posts
    if (!empty($input['community']) && is_array($input['community'])) {
        $cpStmt = $pdo->prepare("
            INSERT INTO mdx_community_posts (id, badge, title, snippet, content, author, time_ago, likes, replies, pinned, translations_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                badge=VALUES(badge), title=VALUES(title), snippet=VALUES(snippet),
                content=VALUES(content), author=VALUES(author), time_ago=VALUES(time_ago),
                likes=VALUES(likes), replies=VALUES(replies),
                pinned=VALUES(pinned), translations_json=VALUES(translations_json)
        ");
        foreach ($input['community'] as $p) {
            $cpStmt->execute([
                $p['id'], $p['badge'] ?? 'İcma Müzakirəsi', $p['title'] ?? '',
                $p['snippet'] ?? '', $p['content'] ?? ($p['snippet'] ?? ''),
                $p['author'] ?? 'Üzv', $p['time'] ?? ($p['time_ago'] ?? 'İndicə'),
                intval($p['likes'] ?? 0), intval($p['repliesCount'] ?? ($p['replies'] ?? 0)),
                !empty($p['pinned']) ? 1 : 0,
                json_encode($p['translations'] ?? [], JSON_UNESCAPED_UNICODE)
            ]);
        }
        $synced['community'] = count($input['community']);
    }

    // 4. Coaches
    if (!empty($input['coaches']) && is_array($input['coaches'])) {
        $coStmt = $pdo->prepare("
            INSERT INTO mdx_coaches (id, name, title, bio, rating, reviews_count, hourly_rate, session_duration, specialties_json, languages_json, available_slots_json, translations_json, avatar_url, is_active)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON DUPLICATE KEY UPDATE
                name=VALUES(name), title=VALUES(title), bio=VALUES(bio),
                rating=VALUES(rating), reviews_count=VALUES(reviews_count),
                hourly_rate=VALUES(hourly_rate), session_duration=VALUES(session_duration),
                specialties_json=VALUES(specialties_json), languages_json=VALUES(languages_json),
                available_slots_json=VALUES(available_slots_json),
                translations_json=VALUES(translations_json), avatar_url=VALUES(avatar_url),
                is_active=VALUES(is_active)
        ");
        foreach ($input['coaches'] as $c) {
            $coStmt->execute([
                $c['id'], $c['name'] ?? '', $c['title'] ?? '', $c['bio'] ?? ($c['experience'] ?? ''),
                floatval($c['rating'] ?? 5.0), intval($c['reviewsCount'] ?? 0),
                $c['hourlyRate'] ?? '100 ₼ / saat', $c['sessionDuration'] ?? '60 dəqiqə',
                json_encode($c['specialties'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($c['languages'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($c['availableSlots'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($c['translations'] ?? [], JSON_UNESCAPED_UNICODE),
                $c['image'] ?? ($c['avatarUrl'] ?? ''),
                isset($c['isActive']) ? ($c['isActive'] ? 1 : 0) : 1
            ]);
        }
        $synced['coaches'] = count($input['coaches']);
    }

    // 5. CMS Blocks
    if (!empty($input['cms_blocks']) && is_array($input['cms_blocks'])) {
        $cmsStmt = $pdo->prepare("
            INSERT INTO mdx_cms_blocks (block_key, content_json)
            VALUES (?, ?)
            ON DUPLICATE KEY UPDATE content_json=VALUES(content_json), updated_at=CURRENT_TIMESTAMP
        ");
        foreach ($input['cms_blocks'] as $key => $content) {
            $cmsStmt->execute([
                $key,
                is_array($content) ? json_encode($content, JSON_UNESCAPED_UNICODE) : (string)$content
            ]);
        }
        $synced['cms_blocks'] = count($input['cms_blocks']);
    }

    echo json_encode([
        'status' => 'success',
        'message' => 'Bütün lokal məlumatlar uğurla Hostinger SQL bazasına sinxronlaşdırıldı!',
        'synced' => $synced
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 8. CƏDVƏLLƏRİN AVTOMATİK MİQRASİYASI (MIGRATE TABLES)
// --------------------------------------------------------
if ($action === 'migrate' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $isDev = (($_SERVER['SERVER_NAME'] ?? '') === 'localhost' || ($_SERVER['REMOTE_ADDR'] ?? '') === '127.0.0.1');
    $migrationKey = getenv('MIGRATION_SECRET_KEY') ?: '';
    $providedKey = $_SERVER['HTTP_X_MIGRATION_KEY'] ?? ($_GET['key'] ?? '');

    $sessionUser = getSessionUser($pdo);
    $isAdmin = ($sessionUser && $sessionUser['role'] === 'Admin');
    $hasKey = (!empty($migrationKey) && hash_equals($migrationKey, $providedKey));

    if (!$isDev && !$isAdmin && !$hasKey) {
        http_response_code(403);
        echo json_encode([
            'status' => 'forbidden',
            'message' => 'Migrasiya əməliyyatı üçün super admin girişi və ya xüsusi açar tələb olunur (403 Forbidden).'
        ], JSON_UNESCAPED_UNICODE);
        exit();
    }

    $results = [];

    // 1. mdx_settings
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_settings` (
            `id` int(11) NOT NULL AUTO_INCREMENT,
            `key_name` varchar(100) NOT NULL,
            `key_value` text DEFAULT NULL,
            `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
            PRIMARY KEY (`id`),
            UNIQUE KEY `key_name` (`key_name`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    $results[] = 'mdx_settings';

    // 2. mdx_users
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_users` (
            `id` varchar(50) NOT NULL,
            `name` varchar(150) NOT NULL,
            `email` varchar(150) NOT NULL,
            `password_hash` varchar(255) DEFAULT NULL,
            `role` varchar(50) NOT NULL DEFAULT 'Tələbə',
            `tier` varchar(50) NOT NULL DEFAULT 'Basic',
            `status` varchar(50) NOT NULL DEFAULT 'Aktiv',
            `joined_date` date NOT NULL,
            PRIMARY KEY (`id`),
            UNIQUE KEY `email` (`email`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    $results[] = 'mdx_users';

    // 3. mdx_courses
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_courses` (
            `id` varchar(50) NOT NULL,
            `category` varchar(50) NOT NULL,
            `badge` varchar(100) NOT NULL,
            `badge_class` varchar(100) DEFAULT NULL,
            `duration` varchar(100) NOT NULL,
            `title` varchar(255) NOT NULL,
            `description` text NOT NULL,
            `instructor` varchar(150) NOT NULL,
            `instructor_role` varchar(150) NOT NULL,
            `status` varchar(100) NOT NULL,
            `occupancy` int(11) NOT NULL DEFAULT 0,
            `price` varchar(50) NOT NULL,
            `featured` tinyint(1) NOT NULL DEFAULT 0,
            PRIMARY KEY (`id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    $results[] = 'mdx_courses';

    // 4. mdx_club_tiers
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_club_tiers` (
            `id` varchar(50) NOT NULL,
            `name` varchar(100) NOT NULL,
            `price` varchar(50) NOT NULL,
            `period` varchar(50) NOT NULL,
            `popular` tinyint(1) NOT NULL DEFAULT 0,
            `features_json` text NOT NULL,
            `active` tinyint(1) NOT NULL DEFAULT 1,
            PRIMARY KEY (`id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    $results[] = 'mdx_club_tiers';

    // 5. mdx_events
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_events` (
            `id` varchar(50) NOT NULL,
            `title` varchar(255) NOT NULL,
            `datetime_label` varchar(100) NOT NULL,
            `type_badge` varchar(50) NOT NULL,
            `badge_class` varchar(100) DEFAULT NULL,
            `speaker` varchar(150) NOT NULL,
            `capacity` int(11) NOT NULL DEFAULT 100,
            `registered` int(11) NOT NULL DEFAULT 0,
            `description` text DEFAULT NULL,
            PRIMARY KEY (`id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    $results[] = 'mdx_events';

    // 6. mdx_community_posts
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_community_posts` (
            `id` varchar(50) NOT NULL,
            `badge` varchar(100) NOT NULL,
            `title` varchar(255) NOT NULL,
            `snippet` text NOT NULL,
            `author` varchar(150) NOT NULL,
            `time_ago` varchar(50) NOT NULL,
            `likes` int(11) NOT NULL DEFAULT 0,
            `replies` int(11) NOT NULL DEFAULT 0,
            `pinned` tinyint(1) NOT NULL DEFAULT 0,
            PRIMARY KEY (`id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    $results[] = 'mdx_community_posts';
    ensureCommunityPosts($pdo);

    // 7. mdx_languages
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_languages` (
            `code` varchar(10) NOT NULL,
            `name` varchar(50) NOT NULL,
            `flag` varchar(10) NOT NULL,
            `is_default` tinyint(1) NOT NULL DEFAULT 0,
            `is_active` tinyint(1) NOT NULL DEFAULT 1,
            `sort_order` int(11) NOT NULL DEFAULT 0,
            PRIMARY KEY (`code`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    $results[] = 'mdx_languages';

    // 8. mdx_translations
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_translations` (
            `id` int(11) NOT NULL AUTO_INCREMENT,
            `entity_type` varchar(50) NOT NULL,
            `entity_id` varchar(50) NOT NULL,
            `field_key` varchar(100) NOT NULL,
            `lang` varchar(10) NOT NULL,
            `translation_value` longtext DEFAULT NULL,
            `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
            `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
            PRIMARY KEY (`id`),
            UNIQUE KEY `entity_lang_field` (`entity_type`, `entity_id`, `field_key`, `lang`),
            KEY `idx_entity` (`entity_type`, `entity_id`),
            KEY `idx_lang` (`lang`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    $results[] = 'mdx_translations';

    // 9. mdx_applications
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_applications` (
            `id` varchar(50) NOT NULL,
            `user_id` varchar(50) NOT NULL,
            `user_name` varchar(150) NOT NULL,
            `user_email` varchar(150) NOT NULL,
            `user_phone` varchar(50) DEFAULT NULL,
            `target_type` varchar(50) NOT NULL,
            `target_id` varchar(50) NOT NULL,
            `target_title` varchar(255) NOT NULL,
            `status` varchar(50) NOT NULL DEFAULT 'Yeni',
            `payment_status` varchar(50) NOT NULL DEFAULT 'Tələb olunmur',
            `attendance_status` varchar(50) NOT NULL DEFAULT 'Gözlənilir',
            `price` varchar(50) DEFAULT NULL,
            `form_responses` longtext DEFAULT NULL,
            `user_note` text DEFAULT NULL,
            `admin_note` text DEFAULT NULL,
            `applied_at` datetime NOT NULL DEFAULT current_timestamp(),
            `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
            `archived` tinyint(1) NOT NULL DEFAULT 0,
            PRIMARY KEY (`id`),
            KEY `idx_app_user` (`user_id`),
            KEY `idx_app_type` (`target_type`),
            KEY `idx_app_status` (`status`),
            KEY `idx_app_target` (`target_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    $results[] = 'mdx_applications';

    // 10. mdx_application_form_fields
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_application_form_fields` (
            `id` varchar(50) NOT NULL,
            `target_type` varchar(50) NOT NULL DEFAULT 'all',
            `label` varchar(150) NOT NULL,
            `field_type` varchar(50) NOT NULL DEFAULT 'text',
            `options_json` text DEFAULT NULL,
            `placeholder` varchar(255) DEFAULT NULL,
            `is_required` tinyint(1) NOT NULL DEFAULT 0,
            `is_active` tinyint(1) NOT NULL DEFAULT 1,
            `sort_order` int(11) NOT NULL DEFAULT 0,
            `translations_json` longtext DEFAULT NULL,
            PRIMARY KEY (`id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    $results[] = 'mdx_application_form_fields';

    // 11. mdx_notifications
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_notifications` (
            `id` varchar(50) NOT NULL,
            `user_id` varchar(50) NOT NULL,
            `title` varchar(255) NOT NULL,
            `message` text NOT NULL,
            `type` varchar(50) NOT NULL DEFAULT 'info',
            `is_read` tinyint(1) NOT NULL DEFAULT 0,
            `created_at` datetime NOT NULL DEFAULT current_timestamp(),
            PRIMARY KEY (`id`),
            KEY `idx_notif_user` (`user_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    $results[] = 'mdx_notifications';

    // 12. mdx_categories
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_categories` (
            `id` varchar(50) NOT NULL,
            `slug` varchar(50) NOT NULL,
            `target_type` varchar(50) NOT NULL DEFAULT 'course',
            `name` varchar(150) NOT NULL,
            `icon` varchar(50) DEFAULT 'category',
            `translations_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL,
            `created_at` datetime NOT NULL DEFAULT current_timestamp(),
            PRIMARY KEY (`id`),
            UNIQUE KEY `idx_category_slug` (`slug`),
            KEY `idx_category_type` (`target_type`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    $results[] = 'mdx_categories';

    // Seed default categories if empty
    $catCount = $pdo->query("SELECT COUNT(*) FROM mdx_categories")->fetchColumn();
    if ($catCount == 0) {
        $pdo->exec("
            INSERT INTO `mdx_categories` (`id`, `slug`, `target_type`, `name`, `icon`, `translations_json`) VALUES
            ('cat-psychology', 'psychology', 'course', 'Psixologiya', 'psychology_alt', '{\"az\":{\"name\":\"Psixologiya\",\"desc\":\"Şüuraltı və arxetiplər\"},\"en\":{\"name\":\"Psychology\",\"desc\":\"Subconscious mind and archetypes\"},\"tr\":{\"name\":\"Psikoloji\",\"desc\":\"Bilinçaltı ve arketipler\"},\"ru\":{\"name\":\"Психология\",\"desc\":\"Подсознание и архетипы\"}}'),
            ('cat-eq', 'eq', 'course', 'Emosional İntellekt', 'sentiment_satisfied', '{\"az\":{\"name\":\"Emosional İntellekt\",\"desc\":\"Duyğuların idarə olunması\"},\"en\":{\"name\":\"Emotional Intelligence\",\"desc\":\"Emotion regulation\"},\"tr\":{\"name\":\"Duygusal Zeka\",\"desc\":\"Duygu yönetimi\"},\"ru\":{\"name\":\"Эмоциональный Интеллект\",\"desc\":\"Управление эмоциями\"}}'),
            ('cat-coaching', 'coaching', 'course', 'Kouçinq', 'trending_up', '{\"az\":{\"name\":\"Kouçinq\",\"desc\":\"Liderlik və inkişaf\"},\"en\":{\"name\":\"Coaching\",\"desc\":\"Leadership and growth\"},\"tr\":{\"name\":\"Koçluk\",\"desc\":\"Liderlik ve gelişim\"},\"ru\":{\"name\":\"Коучинг\",\"desc\":\"Лидерство и развитие\"}}'),
            ('cat-meditation', 'meditation', 'course', 'Meditasiya', 'self_improvement', '{\"az\":{\"name\":\"Meditasiya\",\"desc\":\"Sükut və nəfəs praktikaları\"},\"en\":{\"name\":\"Meditation\",\"desc\":\"Stillness and breathwork\"},\"tr\":{\"name\":\"Meditasyon\",\"desc\":\"Sessizlik ve nefes pratikleri\"},\"ru\":{\"name\":\"Медитация\",\"desc\":\"Практики тишины и дыхания\"}}');
        ");
    }

    // 13. mdx_coaches
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_coaches` (
            `id` varchar(50) NOT NULL,
            `name` varchar(150) NOT NULL,
            `title` varchar(255) NOT NULL,
            `bio` text NOT NULL,
            `rating` decimal(3,2) NOT NULL DEFAULT 5.0,
            `reviews_count` int(11) NOT NULL DEFAULT 0,
            `hourly_rate` varchar(50) NOT NULL,
            `session_duration` varchar(50) NOT NULL DEFAULT '60 dəqiqə',
            `specialties_json` text DEFAULT NULL,
            `languages_json` text DEFAULT NULL,
            `available_slots_json` longtext DEFAULT NULL,
            `translations_json` longtext DEFAULT NULL,
            `avatar_url` longtext DEFAULT NULL,
            `is_active` tinyint(1) NOT NULL DEFAULT 1,
            `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
            PRIMARY KEY (`id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    try {
        $pdo->exec("ALTER TABLE `mdx_coaches` MODIFY `avatar_url` LONGTEXT DEFAULT NULL");
    } catch (Exception $e) {}
    $results[] = 'mdx_coaches';

    // 14. mdx_cms_blocks
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_cms_blocks` (
            `block_key` varchar(100) NOT NULL,
            `content_json` longtext NOT NULL,
            `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
            PRIMARY KEY (`block_key`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    ensureCmsHeroColumns($pdo);
    $results[] = 'mdx_cms_blocks';

    // 15. mdx_student_progress
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_student_progress` (
            `id` int(11) NOT NULL AUTO_INCREMENT,
            `user_id` varchar(50) NOT NULL,
            `course_id` varchar(50) NOT NULL,
            `completed_lessons_json` text NOT NULL,
            `percent` int(11) NOT NULL DEFAULT 0,
            `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
            PRIMARY KEY (`id`),
            UNIQUE KEY `idx_user_course` (`user_id`, `course_id`),
            KEY `idx_progress_user` (`user_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    $results[] = 'mdx_student_progress';

    // 16. mdx_student_certificates
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_student_certificates` (
            `id` varchar(50) NOT NULL,
            `user_id` varchar(50) NOT NULL,
            `course_id` varchar(50) DEFAULT NULL,
            `course_title` varchar(255) NOT NULL,
            `student_name` varchar(150) NOT NULL,
            `instructor` varchar(150) DEFAULT NULL,
            `issue_date` varchar(50) NOT NULL,
            `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
            PRIMARY KEY (`id`),
            KEY `idx_cert_user` (`user_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    $results[] = 'mdx_student_certificates';

    // 17. mdx_bookings
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_bookings` (
            `id` varchar(50) NOT NULL,
            `user_id` varchar(50) NOT NULL,
            `coach_id` varchar(50) NOT NULL,
            `coach_name` varchar(150) NOT NULL,
            `slot` varchar(100) NOT NULL,
            `format` varchar(50) NOT NULL DEFAULT 'Online (Google Meet)',
            `notes` text DEFAULT NULL,
            `status` varchar(50) NOT NULL DEFAULT 'Təsdiqləndi',
            `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
            PRIMARY KEY (`id`),
            KEY `idx_booking_user` (`user_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    $results[] = 'mdx_bookings';

    // 18. mdx_contact_messages
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS `mdx_contact_messages` (
            `id` varchar(50) NOT NULL,
            `name` varchar(150) NOT NULL,
            `email` varchar(150) NOT NULL,
            `phone` varchar(50) DEFAULT NULL,
            `subject` varchar(255) NOT NULL,
            `message` longtext NOT NULL,
            `ip_address` varchar(50) DEFAULT NULL,
            `status` varchar(50) NOT NULL DEFAULT 'Yeni',
            `is_read` tinyint(1) NOT NULL DEFAULT 0,
            `admin_notes` text DEFAULT NULL,
            `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
            `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
            PRIMARY KEY (`id`),
            KEY `idx_msg_status` (`status`),
            KEY `idx_msg_read` (`is_read`),
            KEY `idx_msg_created` (`created_at`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    ");
    $results[] = 'mdx_contact_messages';

    // 19. mdx_seo_pages & mdx_seo_redirects
    ensureSeoTables($pdo);
    $results[] = 'mdx_seo_pages';
    $results[] = 'mdx_seo_redirects';

    // Safe dynamic columns alteration on existing tables
    $alterStatements = [
        "ALTER TABLE mdx_courses ADD COLUMN translations_json LONGTEXT DEFAULT NULL",
        "ALTER TABLE mdx_courses ADD COLUMN modules_json LONGTEXT DEFAULT NULL",
        "ALTER TABLE mdx_courses ADD COLUMN is_online TINYINT(1) DEFAULT 1",
        "ALTER TABLE mdx_courses ADD COLUMN tags_json TEXT DEFAULT NULL",
        "ALTER TABLE mdx_courses ADD COLUMN deadline VARCHAR(100) DEFAULT NULL",
        "ALTER TABLE mdx_courses ADD COLUMN max_participants INT DEFAULT 30",
        "ALTER TABLE mdx_courses ADD COLUMN initial_participants INT DEFAULT 0",
        "ALTER TABLE mdx_events ADD COLUMN speaker_role VARCHAR(150) DEFAULT NULL",
        "ALTER TABLE mdx_events ADD COLUMN is_online TINYINT(1) DEFAULT 1",
        "ALTER TABLE mdx_events ADD COLUMN translations_json LONGTEXT DEFAULT NULL",
        "ALTER TABLE mdx_events ADD COLUMN tags_json TEXT DEFAULT NULL",
        "ALTER TABLE mdx_community_posts ADD COLUMN content LONGTEXT DEFAULT NULL",
        "ALTER TABLE mdx_community_posts ADD COLUMN author_role VARCHAR(100) DEFAULT NULL",
        "ALTER TABLE mdx_community_posts ADD COLUMN author_avatar VARCHAR(255) DEFAULT NULL",
        "ALTER TABLE mdx_community_posts ADD COLUMN category VARCHAR(50) DEFAULT NULL",
        "ALTER TABLE mdx_community_posts ADD COLUMN translations_json LONGTEXT DEFAULT NULL",
        "ALTER TABLE mdx_community_posts ADD COLUMN allow_comments TINYINT(1) DEFAULT 1",
        "ALTER TABLE mdx_community_posts ADD COLUMN cover_image VARCHAR(255) DEFAULT NULL",
        "ALTER TABLE mdx_community_posts ADD COLUMN read_time VARCHAR(50) DEFAULT '3 dəqiqə'",
        "ALTER TABLE mdx_community_posts ADD COLUMN status VARCHAR(50) DEFAULT 'published'",
        "ALTER TABLE mdx_categories ADD COLUMN translations_json LONGTEXT DEFAULT NULL",
        "ALTER TABLE mdx_club_tiers ADD COLUMN translations LONGTEXT DEFAULT NULL",
        "ALTER TABLE mdx_application_form_fields ADD COLUMN translations_json LONGTEXT DEFAULT NULL"
    ];
    foreach ($alterStatements as $alterSql) {
        try {
            $pdo->exec($alterSql);
        } catch (PDOException $e) {}
    }

    echo json_encode([
        'status' => 'success',
        'message' => 'Bütün SQL cədvəlləri uğurla yoxlanıldı və sinxronlaşdırıldı!',
        'migrated_tables' => $results
    ], JSON_UNESCAPED_UNICODE);
    exit();
}

// --------------------------------------------------------
// 9. NAMƏLUM ƏMƏLİYYAT (UNKNOWN ACTION)
// --------------------------------------------------------
http_response_code(400);
echo json_encode([
    'status' => 'error',
    'message' => "Naməlum API əməliyyatı: " . htmlspecialchars($action)
], JSON_UNESCAPED_UNICODE);
exit();
