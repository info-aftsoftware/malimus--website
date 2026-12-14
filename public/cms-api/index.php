<?php
/**
 * ARGE TEKNOMÜŞAVİR — Yönetim paneli içerik API'si (tek giriş noktası).
 *
 *   GET  ?islem=durum   → oturum durumu + CSRF belirteci
 *   POST ?islem=giris   → kullanıcı adı + şifre ile giriş
 *   POST ?islem=cikis   → çıkış
 *   POST ?islem=hesap-ad      → kendi ad soyadını değiştirme
 *   POST ?islem=kullanici-adi → kendi kullanıcı adını değiştirme (mevcut şifre ister; yeniden giriş)
 *   POST ?islem=sifre         → kendi şifresini değiştirme (mevcut şifre ister; yeniden giriş)
 *   POST ?islem=decap   → Decap CMS içerik işlemleri (yalnızca tanımlı işlemler)
 *   POST ?islem=yayin   → son kaydın yayın (GitHub Actions) durumu
 *
 * Genel amaçlı bir GitHub vekili DEĞİLDİR: depo, dal, uç nokta ve dosya yolu istemciden
 * seçilemez; yalnızca _lib/Kurallar.php'de izin verilen içerik dosyaları işlenir.
 */
declare(strict_types=1);

define('ARGE_API', true);
require __DIR__ . '/_lib/baslat.php';
require __DIR__ . '/_lib/Oturum.php';
require __DIR__ . '/_lib/GitHub.php';
require __DIR__ . '/_lib/Kurallar.php';
require __DIR__ . '/_lib/Depo.php';
require __DIR__ . '/_lib/DecapAdaptor.php';

ini_set('display_errors', '0');
Api::basliklar();

try {
    $islem = (string) ($_GET['islem'] ?? '');
    Oturum::baslat();

    if ($islem === 'durum') {
        if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'GET') {
            throw new ApiHatasi('Geçersiz istek.', 405, 'yontem');
        }
        Api::yanit(Oturum::durum());
        exit;
    }

    Oturum::istekDenetle();

    switch ($islem) {
        case 'giris':
            Api::yanit(Oturum::giris(Api::govde()));
            break;

        case 'cikis':
            Oturum::cikis();
            Api::yanit(['tamam' => true]);
            break;

        // Hesap ayarları: yalnızca oturumdaki kullanıcının KENDİ hesabı (kimlik oturumdan alınır).
        case 'hesap-ad':
            Api::yanit(Oturum::adSoyadDegistir(Api::govde()));
            break;

        case 'kullanici-adi':
            Api::yanit(Oturum::kullaniciAdiDegistir(Api::govde()));
            break;

        case 'sifre':
            Api::yanit(Oturum::sifreDegistir(Api::govde()));
            break;

        case 'decap':
            $govde = Api::govde();
            $eylem = is_string($govde['action'] ?? null) ? $govde['action'] : '';
            $parametreler = is_array($govde['params'] ?? null) ? $govde['params'] : [];
            if (DecapAdaptor::okumaMi($eylem)) {
                $kullanici = Oturum::yetkiIste('icerik.oku');
            } elseif (DecapAdaptor::yazmaMi($eylem)) {
                $kullanici = Oturum::yetkiIste($eylem === 'persistMedia' ? 'medya.yaz' : 'icerik.yaz');
            } else {
                Oturum::gecerliKullanici(true);
                throw new ApiHatasi('Bu işlem desteklenmiyor.', 400, 'islem');
            }
            // Okuma işlemleri oturum verisini değiştirmez: oturum kilidi bırakılır, istekler birbirini beklemez.
            if (DecapAdaptor::okumaMi($eylem)) {
                session_write_close();
            }
            $adaptor = new DecapAdaptor(new Depo(new GitHubIstemcisi()));
            Api::yanit($adaptor->isle($eylem, $parametreler, $kullanici));
            break;

        case 'yayin':
            Oturum::yetkiIste('yayin.durum');
            $commit = isset($_SESSION['son_commit']) && is_string($_SESSION['son_commit']) ? $_SESSION['son_commit'] : null;
            session_write_close();
            $depo = new Depo(new GitHubIstemcisi());
            Api::yanit($depo->yayinDurumu($commit));
            break;

        default:
            throw new ApiHatasi('Geçersiz istek.', 404, 'islem');
    }
} catch (ApiHatasi $h) {
    Api::hataYanit($h);
} catch (Throwable $e) {
    // Ayrıntı yalnızca sunucu günlüğüne (gizli bilgi içermeyen özet); kullanıcıya genel mesaj.
    Api::gunluk('hata', 'Beklenmeyen hata', ['tur' => get_class($e), 'dosya' => basename($e->getFile()), 'satir' => $e->getLine()]);
    Api::hataYanit(new ApiHatasi('Beklenmeyen bir sunucu hatası oluştu. Lütfen tekrar deneyin.', 500, 'sunucu'));
}
