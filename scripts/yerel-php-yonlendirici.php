<?php
/**
 * YEREL TEST İÇİN `php -S` yönlendiricisi (üretimde Apache + .htaccess kullanılır).
 * Hostinger'daki .htaccess kurallarının etkisini taklit eder:
 *   - /cms-api/ altında yalnızca index.php çalışır; _lib/ ve diğer dosyalar 403
 *   - nokta ile başlayan dosyalar (.htaccess vb.) 403
 *   - public/ içindeki diğer PHP dosyaları (contact.php) yerelde çalıştırılmaz
 */
declare(strict_types=1);

$yol = rawurldecode((string) parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH));
$kok = realpath(__DIR__ . '/../public');

function reddet(int $durum): bool
{
    http_response_code($durum);
    header('Content-Type: text/plain; charset=utf-8');
    echo $durum === 403 ? 'Forbidden' : 'Not Found';
    return true;
}

if (strpos($yol, "\0") !== false || preg_match('~(^|/)\.~', $yol)) {
    return reddet(403);
}
if ($yol === '/cms-api' || $yol === '/cms-api/' || $yol === '/cms-api/index.php') {
    $_SERVER['SCRIPT_NAME'] = '/cms-api/index.php';
    require $kok . '/cms-api/index.php';
    return true;
}
if (strpos($yol, '/cms-api/') === 0) {
    return reddet(403);
}
if (preg_match('~\.(php\d?|phtml|phar)$~i', $yol)) {
    return reddet(404);
}
$dosya = realpath($kok . $yol);
if ($dosya === false || strpos($dosya, $kok) !== 0) {
    return reddet(404);
}
if (is_dir($dosya)) {
    if (substr($yol, -1) !== '/') {
        header('Location: ' . $yol . '/', true, 301);
        return true;
    }
    if (!is_file($dosya . '/index.html')) {
        return reddet(404);
    }
}
return false; // statik dosya: yerleşik sunucu sunar
