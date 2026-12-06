<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');

const SITE_NAME = 'ARGE TEKNOMÜŞAVİR Mali Müşavirlik';

$smtpConfig = [
    'host' => getenv('SMTP_HOST') ?: 'smtp.hostinger.com',
    'port' => (int)(getenv('SMTP_PORT') ?: 465),
    'user' => getenv('SMTP_USER') ?: 'info@teknomusavir.com',
    'pass' => getenv('SMTP_PASS') ?: '',
    'from' => getenv('SMTP_FROM') ?: 'info@teknomusavir.com',
    'recipient' => getenv('CONTACT_RECIPIENT') ?: 'info@teknomusavir.com',
];

$externalConfig = dirname(__DIR__) . '/contact-config.php';
if (is_file($externalConfig)) {
    $loadedConfig = require $externalConfig;
    if (is_array($loadedConfig)) {
        $smtpConfig = array_merge($smtpConfig, $loadedConfig);
    }
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['error' => 'Sadece POST isteği kabul edilir.']);
    exit;
}

$rawBody = file_get_contents('php://input');
$data = json_decode($rawBody ?: '', true);

if (!is_array($data)) {
    $data = $_POST;
}

function value(array $data, string $key): string
{
    return trim((string)($data[$key] ?? ''));
}

function header_safe(string $value): string
{
    return str_replace(["\r", "\n"], '', $value);
}

function smtp_read($socket): array
{
    $response = '';

    while (($line = fgets($socket, 515)) !== false) {
        $response .= $line;
        if (strlen($line) >= 4 && $line[3] === ' ') {
            break;
        }
    }

    $code = (int)substr($response, 0, 3);
    return [$code, $response];
}

function smtp_command($socket, string $command, array $expectedCodes): void
{
    fwrite($socket, $command . "\r\n");
    [$code, $response] = smtp_read($socket);

    if (!in_array($code, $expectedCodes, true)) {
        throw new RuntimeException('SMTP command failed: ' . $response);
    }
}

function smtp_send_mail(array $config, string $subject, string $body, string $replyToEmail, string $replyToName): void
{
    if (($config['pass'] ?? '') === '') {
        throw new RuntimeException('SMTP password is not configured.');
    }

    $socket = stream_socket_client(
        'ssl://' . $config['host'] . ':' . $config['port'],
        $errno,
        $errstr,
        20,
        STREAM_CLIENT_CONNECT
    );

    if (!$socket) {
        throw new RuntimeException('SMTP connection failed: ' . $errstr);
    }

    stream_set_timeout($socket, 20);

    try {
        [$code, $response] = smtp_read($socket);
        if ($code !== 220) {
            throw new RuntimeException('SMTP greeting failed: ' . $response);
        }

        $host = $_SERVER['HTTP_HOST'] ?? 'teknomusavir.com';
        smtp_command($socket, 'EHLO ' . $host, [250]);
        smtp_command($socket, 'AUTH LOGIN', [334]);
        smtp_command($socket, base64_encode((string)$config['user']), [334]);
        smtp_command($socket, base64_encode((string)$config['pass']), [235]);
        smtp_command($socket, 'MAIL FROM:<' . $config['from'] . '>', [250]);
        smtp_command($socket, 'RCPT TO:<' . $config['recipient'] . '>', [250, 251]);
        smtp_command($socket, 'DATA', [354]);

        $headers = [
            'MIME-Version: 1.0',
            'Content-Type: text/plain; charset=UTF-8',
            'Content-Transfer-Encoding: 8bit',
            'From: ' . header_safe(SITE_NAME) . ' <' . header_safe((string)$config['from']) . '>',
            'Reply-To: ' . header_safe($replyToName) . ' <' . header_safe($replyToEmail) . '>',
            'Subject: =?UTF-8?B?' . base64_encode($subject) . '?=',
            'To: <' . header_safe((string)$config['recipient']) . '>',
            'Date: ' . date(DATE_RFC2822),
        ];

        $message = implode("\r\n", $headers) . "\r\n\r\n" . $body;
        $message = preg_replace('/^\./m', '..', $message);

        fwrite($socket, $message . "\r\n.\r\n");
        [$dataCode, $dataResponse] = smtp_read($socket);
        if ($dataCode !== 250) {
            throw new RuntimeException('SMTP send failed: ' . $dataResponse);
        }

        smtp_command($socket, 'QUIT', [221]);
    } finally {
        fclose($socket);
    }
}

$botcheck = value($data, 'botcheck');
if ($botcheck !== '') {
    echo json_encode(['ok' => true]);
    exit;
}

$name = value($data, 'name');
$company = value($data, 'company');
$phone = value($data, 'phone');
$email = value($data, 'email');
$subject = value($data, 'subject');
$message = value($data, 'message');

if ($name === '' || $phone === '' || $email === '') {
    http_response_code(400);
    echo json_encode(['error' => 'Ad soyad, telefon ve e-posta alanları zorunludur.']);
    exit;
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(['error' => 'Lütfen geçerli bir e-posta adresi girin.']);
    exit;
}

$mailSubject = '[Site] ' . ($subject !== '' ? $subject : 'Yeni İletişim Formu') . ' - ' . $name;

$plainText = implode("\n", [
    'Yeni iletişim formu mesajı',
    '',
    'Ad Soyad: ' . $name,
    'Firma / Teknokent: ' . ($company !== '' ? $company : '-'),
    'Telefon: ' . $phone,
    'E-posta: ' . $email,
    'Konu: ' . ($subject !== '' ? $subject : '-'),
    '',
    'Mesaj:',
    $message !== '' ? $message : '-',
    '',
    'Bu mesaj teknomusavir.com iletişim formu üzerinden gönderilmiştir.',
]);

try {
    smtp_send_mail(
        $smtpConfig,
        $mailSubject,
        $plainText,
        header_safe($email),
        header_safe($name)
    );
} catch (Throwable $error) {
    error_log('Contact SMTP error: ' . $error->getMessage());
    http_response_code(500);
    echo json_encode(['error' => 'Mesaj gönderilemedi. Lütfen doğrudan telefon veya e-posta ile iletişime geçin.']);
    exit;
}

echo json_encode(['ok' => true]);
