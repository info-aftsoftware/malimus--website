<?php
/**
 * İçerik API'si — ortak başlangıç: ayarlar, yanıt biçimi, hata yönetimi, istek okuma.
 *
 * Bu klasördeki dosyalar doğrudan çağrılamaz (.htaccess + ARGE_API denetimi).
 * Tek giriş noktası: public/cms-api/index.php
 */
declare(strict_types=1);

if (!defined('ARGE_API')) {
    http_response_code(404);
    exit;
}

/** Kullanıcıya gösterilebilen (Türkçe) hata. Mesajda hiçbir gizli bilgi bulunmaz. */
final class ApiHatasi extends RuntimeException
{
    public int $durum;
    public string $kod;

    public function __construct(string $mesaj, int $durum = 400, string $kod = 'gecersiz')
    {
        parent::__construct($mesaj);
        $this->durum = $durum;
        $this->kod = $kod;
    }
}

final class Api
{
    /** Bir istekte kabul edilen en büyük gövde (5 MB görsel ≈ 6,7 MB base64 + içerik). */
    public const EN_BUYUK_ISTEK = 12 * 1024 * 1024;

    /** @var array<string,mixed> */
    private static array $ayar = [];

    /** @return array<string,mixed> */
    public static function ayar(): array
    {
        if (self::$ayar) {
            return self::$ayar;
        }
        // Gizli ayarlar public_html'in BİR ÜST klasöründedir: <üst>/public_html/cms-api/_lib/baslat.php
        $yol = dirname(__DIR__, 3) . '/cms-api-config.php';
        if (!is_file($yol)) {
            self::gunluk('hata', 'Ayar dosyası bulunamadı (cms-api-config.php).');
            throw new ApiHatasi('Yönetim paneli henüz yapılandırılmamış. Geliştiriciye bildirin.', 503, 'yapilandirma');
        }
        $a = require $yol;
        if (!is_array($a) || empty($a['veri_klasoru']) || empty($a['github']) || empty($a['izinli_kokenler'])) {
            throw new ApiHatasi('Yönetim paneli ayarları eksik. Geliştiriciye bildirin.', 503, 'yapilandirma');
        }
        $a['veri_klasoru'] = rtrim((string) $a['veri_klasoru'], '/');
        self::$ayar = $a;
        return $a;
    }

    /** Veri klasöründe (public_html dışında) alt klasör; yoksa yalnızca sahibine açık oluşturulur. */
    public static function klasor(string $ad): string
    {
        $yol = self::ayar()['veri_klasoru'] . '/' . $ad;
        if (!is_dir($yol) && !@mkdir($yol, 0700, true) && !is_dir($yol)) {
            throw new ApiHatasi('Sunucu veri klasörü oluşturulamadı. Geliştiriciye bildirin.', 500, 'sunucu');
        }
        return $yol;
    }

    public static function basliklar(): void
    {
        header('Content-Type: application/json; charset=utf-8');
        header('Cache-Control: no-store, max-age=0');
        header('Pragma: no-cache');
        header('X-Content-Type-Options: nosniff');
        header('X-Robots-Tag: noindex, nofollow, noarchive');
        header('Referrer-Policy: no-referrer');
        header('Cross-Origin-Resource-Policy: same-origin');
        header("Content-Security-Policy: default-src 'none'; frame-ancestors 'none'");
        header('X-Frame-Options: DENY');
    }

    /** @param mixed $veri */
    public static function yanit($veri, int $durum = 200): void
    {
        http_response_code($durum);
        echo json_encode($veri, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE);
    }

    public static function hataYanit(ApiHatasi $h): void
    {
        // Decap'in proxy arka ucu hata metnini "error" alanından okur.
        self::yanit(['error' => $h->getMessage(), 'kod' => $h->kod], $h->durum);
    }

    /**
     * JSON istek gövdesini okur. Boyut sınırı, içerik türü ve JSON yapısı denetlenir.
     * @return array<string,mixed>
     */
    public static function govde(): array
    {
        $tur = strtolower((string) ($_SERVER['CONTENT_TYPE'] ?? ''));
        if (strpos($tur, 'application/json') !== 0) {
            throw new ApiHatasi('Geçersiz istek biçimi.', 415, 'icerik_turu');
        }
        $uzunluk = (int) ($_SERVER['CONTENT_LENGTH'] ?? 0);
        if ($uzunluk > self::EN_BUYUK_ISTEK) {
            throw new ApiHatasi('İstek çok büyük. Görseller en fazla 5 MB olabilir.', 413, 'cok_buyuk');
        }
        $ham = file_get_contents('php://input', false, null, 0, self::EN_BUYUK_ISTEK + 1);
        if ($ham === false || strlen($ham) > self::EN_BUYUK_ISTEK) {
            throw new ApiHatasi('İstek çok büyük. Görseller en fazla 5 MB olabilir.', 413, 'cok_buyuk');
        }
        try {
            $veri = json_decode($ham, true, 64, JSON_THROW_ON_ERROR | JSON_BIGINT_AS_STRING);
        } catch (JsonException $e) {
            throw new ApiHatasi('İstek okunamadı.', 400, 'json');
        }
        if (!is_array($veri) || array_is_list($veri)) {
            throw new ApiHatasi('İstek okunamadı.', 400, 'json');
        }
        return $veri;
    }

    /**
     * Sunucu günlüğü (public_html dışında). Gizli bilgi YAZILMAZ: çağıranlar yalnızca
     * işlem adı, dosya yolu, kullanıcı kimliği ve commit özeti gibi bilgiler verir.
     * @param array<string,mixed> $ek
     */
    public static function gunluk(string $tur, string $mesaj, array $ek = []): void
    {
        try {
            $klasor = self::ayar()['veri_klasoru'] . '/gunluk';
            if (!is_dir($klasor)) {
                @mkdir($klasor, 0700, true);
            }
            $satir = json_encode(
                ['zaman' => gmdate('c'), 'tur' => $tur, 'mesaj' => $mesaj] + $ek,
                JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_INVALID_UTF8_SUBSTITUTE
            );
            @file_put_contents($klasor . '/' . gmdate('Y-m') . '.log', $satir . "\n", FILE_APPEND | LOCK_EX);
        } catch (Throwable $e) {
            error_log('cms-api: günlük yazılamadı');
        }
    }

    /** Dosyayı yarım kalmayacak şekilde (geçici dosya + yeniden adlandırma) yazar. */
    public static function guvenliYaz(string $yol, string $icerik): void
    {
        $gecici = $yol . '.' . bin2hex(random_bytes(6)) . '.tmp';
        if (@file_put_contents($gecici, $icerik, LOCK_EX) === false) {
            throw new ApiHatasi('Sunucu verisi yazılamadı. Geliştiriciye bildirin.', 500, 'sunucu');
        }
        @chmod($gecici, 0600);
        if (!@rename($gecici, $yol)) {
            @unlink($gecici);
            throw new ApiHatasi('Sunucu verisi yazılamadı. Geliştiriciye bildirin.', 500, 'sunucu');
        }
    }
}

if (!function_exists('array_is_list')) {
    // PHP 8.1 öncesi için (Hostinger'da 8.1+ önerilir)
    function array_is_list(array $a): bool
    {
        $i = 0;
        foreach ($a as $k => $_) {
            if ($k !== $i++) {
                return false;
            }
        }
        return true;
    }
}
