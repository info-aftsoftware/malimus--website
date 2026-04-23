<?php
declare(strict_types=1);

header('Content-Type: application/json; charset=UTF-8');
header('X-Content-Type-Options: nosniff');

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

$recipient = 'saadet.durukan@argeteknoparkmalimusavirlik.com';
$siteName = 'Ar-Ge & Teknokent Mali Müşavirlik';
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
    'Bu mesaj argeteknoparkmalimusavirlik.com iletişim formu üzerinden gönderilmiştir.',
]);

$headers = [
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 8bit',
    'From: ' . header_safe($siteName) . ' <no-reply@argeteknoparkmalimusavirlik.com>',
    'Reply-To: ' . header_safe($name) . ' <' . header_safe($email) . '>',
    'X-Mailer: PHP/' . phpversion(),
];

$sent = mail(
    $recipient,
    '=?UTF-8?B?' . base64_encode($mailSubject) . '?=',
    $plainText,
    implode("\r\n", $headers)
);

if (!$sent) {
    http_response_code(500);
    echo json_encode(['error' => 'Mesaj gönderilemedi. Lütfen doğrudan telefon veya e-posta ile iletişime geçin.']);
    exit;
}

echo json_encode(['ok' => true]);
