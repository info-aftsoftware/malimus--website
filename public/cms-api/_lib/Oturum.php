<?php
/**
 * Kullanıcı adı + şifre ile panel girişi ve kullanıcının kendi hesap ayarları.
 *
 * - Kullanıcılar public_html DIŞINDAKİ veri klasöründe, kullanicilar.json dosyasındadır.
 *   Herkese açık kayıt yoktur; hesaplar yalnızca scripts/panel-kullanici.php ile oluşturulur.
 * - Her hesabın değişmez dahili kimliği ("id") vardır; oturum ve yetki bu kimliğe bağlıdır,
 *   kullanıcı adına değil. Kullanıcı adları büyük/küçük harfe duyarsız olarak benzersizdir.
 * - Kullanıcı yalnızca KENDİ ad soyadını, kullanıcı adını ve şifresini değiştirebilir; rol,
 *   kimlik veya başka hesap alanı gönderilirse istek reddedilir. Kullanıcı adı veya şifre
 *   değişince tüm oturumlar (bu oturum dahil) kapanır ve yeniden giriş istenir.
 * - Şifreler password_hash / password_verify ile saklanır ve doğrulanır.
 * - Oturum: PHP oturumu, HttpOnly + Secure + SameSite=Strict çerez, katı mod, girişte yeni
 *   oturum kimliği (oturum sabitleme önlemi), boşta kalma ve en uzun süre sınırı.
 * - Her istekte kullanıcının hâlâ etkin olduğu ve "oturum sürümü"nün değişmediği denetlenir:
 *   kullanıcı devre dışı bırakılınca, şifresi veya kullanıcı adı değişince açık oturumları geçersiz olur.
 * - CSRF: her değiştirici istek X-CSRF-Token başlığı + izinli köken (Origin) ister.
 * - Hatalı giriş denemeleri kullanıcı adı ve IP başına sınırlandırılır.
 */
declare(strict_types=1);

if (!defined('ARGE_API')) {
    http_response_code(404);
    exit;
}

final class Oturum
{
    /** Rol → izinler. Yetki her API isteğinde sunucuda denetlenir. */
    private const YETKILER = [
        // Müşteri: içerik ve görseller (kod, ayar, iş akışı vb. API'de hiç yoktur).
        'musteri' => ['icerik.oku', 'icerik.yaz', 'medya.yaz', 'yayin.durum'],
        // Geliştirici: panelde aynı içerik yetkileri. Kod/depo/sunucu işleri panelden değil,
        // GitHub ve Hostinger üzerinden yapılır.
        'gelistirici' => ['icerik.oku', 'icerik.yaz', 'medya.yaz', 'yayin.durum'],
    ];

    private const AD_HATA_SINIRI = 5;       // 15 dakikada aynı kullanıcı adı için
    private const IP_HATA_SINIRI = 20;      // 15 dakikada aynı IP için
    private const HATA_PENCERESI = 900;     // saniye
    private const KILIT_SURESI = 900;       // saniye

    /** 3–32 karakter; harf/rakam ile başlar ve biter; arada . _ - olabilir (yalnızca ASCII). */
    public const KULLANICI_ADI_DESENI = '/^[A-Za-z0-9](?:[A-Za-z0-9._-]{1,30})[A-Za-z0-9]$/';

    /** @var array<string,mixed>|null */
    private static ?array $kullanici = null;

    public static function guvenliCerez(): bool
    {
        return (Api::ayar()['guvenli_cerez'] ?? true) !== false;
    }

    public static function baslat(): void
    {
        if (session_status() === PHP_SESSION_ACTIVE) {
            return;
        }
        $guvenli = self::guvenliCerez();
        ini_set('session.use_strict_mode', '1');
        ini_set('session.use_only_cookies', '1');
        ini_set('session.use_trans_sid', '0');
        ini_set('session.cookie_httponly', '1');
        ini_set('session.cache_limiter', '');
        ini_set('session.gc_maxlifetime', (string) (self::enUzunSaniye() + 600));
        session_save_path(Api::klasor('oturumlar'));
        // __Host- öneki: yalnızca HTTPS, Path=/ ve alan adı bağımsız çerez (tarayıcı zorlar).
        session_name($guvenli ? '__Host-argepanel' : 'argepanel');
        session_set_cookie_params([
            'lifetime' => 0,
            'path' => '/',
            'secure' => $guvenli,
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
        session_start();
    }

    private static function bostaSaniye(): int
    {
        return 60 * (int) (Api::ayar()['oturum']['bosta_dakika'] ?? 30);
    }

    private static function enUzunSaniye(): int
    {
        return 3600 * (int) (Api::ayar()['oturum']['en_uzun_saat'] ?? 8);
    }

    public static function csrf(): string
    {
        if (empty($_SESSION['csrf']) || !is_string($_SESSION['csrf'])) {
            $_SESSION['csrf'] = bin2hex(random_bytes(32));
        }
        return $_SESSION['csrf'];
    }

    /**
     * Değiştirici isteklerde: köken + CSRF belirteci. Oturum açılmadan önceki istekler
     * (giriş) de belirteç ister; belirteç "durum" isteğiyle alınır.
     */
    public static function istekDenetle(): void
    {
        if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
            throw new ApiHatasi('Geçersiz istek.', 405, 'yontem');
        }
        $koken = $_SERVER['HTTP_ORIGIN'] ?? '';
        $izinli = (array) Api::ayar()['izinli_kokenler'];
        if ($koken === '' || !in_array($koken, $izinli, true)) {
            Api::gunluk('guvenlik', 'İzinsiz köken', ['koken' => substr((string) $koken, 0, 100)]);
            throw new ApiHatasi('Bu istek kabul edilmedi.', 403, 'koken');
        }
        $belirtec = (string) ($_SERVER['HTTP_X_CSRF_TOKEN'] ?? '');
        if ($belirtec === '' || empty($_SESSION['csrf']) || !hash_equals((string) $_SESSION['csrf'], $belirtec)) {
            throw new ApiHatasi('Güvenlik belirteci geçersiz. Sayfayı yenileyip tekrar deneyin.', 403, 'csrf');
        }
    }

    /* ── Kullanıcı dosyası ───────────────────────────────────────────── */

    private static function kullaniciDosyasi(): string
    {
        return Api::ayar()['veri_klasoru'] . '/kullanicilar.json';
    }

    /** @return list<array<string,mixed>> */
    public static function kullanicilar(): array
    {
        $yol = self::kullaniciDosyasi();
        if (!is_file($yol)) {
            return [];
        }
        $f = fopen($yol, 'rb');
        if ($f === false) {
            return [];
        }
        flock($f, LOCK_SH);
        $ham = stream_get_contents($f);
        flock($f, LOCK_UN);
        fclose($f);
        $veri = json_decode((string) $ham, true);
        return is_array($veri['kullanicilar'] ?? null) ? array_values($veri['kullanicilar']) : [];
    }

    /** @param callable(list<array<string,mixed>>):list<array<string,mixed>> $degistir */
    private static function kullanicilariGuncelle(callable $degistir): void
    {
        $kilit = fopen(Api::ayar()['veri_klasoru'] . '/kullanicilar.lock', 'c');
        if ($kilit === false) {
            throw new ApiHatasi('Sunucu verisi yazılamadı.', 500, 'sunucu');
        }
        flock($kilit, LOCK_EX);
        try {
            $liste = $degistir(self::kullanicilar());
            Api::guvenliYaz(
                self::kullaniciDosyasi(),
                json_encode(['kullanicilar' => $liste], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n"
            );
        } finally {
            flock($kilit, LOCK_UN);
            fclose($kilit);
        }
    }

    /** Benzersizlik anahtarı: büyük/küçük harfe duyarsız (yalnızca ASCII ad kabul edilir). */
    public static function adAnahtari(string $kullaniciAdi): string
    {
        return strtolower(trim($kullaniciAdi));
    }

    /** @param list<array<string,mixed>> $liste @return array<string,mixed>|null */
    private static function kimlikleBul(array $liste, string $id): ?array
    {
        foreach ($liste as $k) {
            if (isset($k['id']) && (string) $k['id'] === $id) {
                return $k;
            }
        }
        return null;
    }

    /** @param list<array<string,mixed>> $liste @return array<string,mixed>|null */
    private static function adlaBul(array $liste, string $kullaniciAdi): ?array
    {
        $anahtar = self::adAnahtari($kullaniciAdi);
        foreach ($liste as $k) {
            if (isset($k['kullanici_adi']) && self::adAnahtari((string) $k['kullanici_adi']) === $anahtar) {
                return $k;
            }
        }
        return null;
    }

    /* ── Hız sınırı ──────────────────────────────────────────────────── */

    private static function hizDosyasi(string $anahtar): string
    {
        return Api::klasor('hiz') . '/' . hash('sha256', $anahtar) . '.json';
    }

    /** @return array{sayi:int,ilk:int,kilit:int} */
    private static function hizOku(string $anahtar): array
    {
        $v = @json_decode((string) @file_get_contents(self::hizDosyasi($anahtar)), true);
        $simdi = time();
        if (!is_array($v) || ($simdi - (int) ($v['ilk'] ?? 0) > self::HATA_PENCERESI && (int) ($v['kilit'] ?? 0) < $simdi)) {
            return ['sayi' => 0, 'ilk' => $simdi, 'kilit' => 0];
        }
        return ['sayi' => (int) $v['sayi'], 'ilk' => (int) $v['ilk'], 'kilit' => (int) $v['kilit']];
    }

    private static function hizKilitliMi(string ...$anahtarlar): void
    {
        foreach ($anahtarlar as $a) {
            $v = self::hizOku($a);
            if ($v['kilit'] > time()) {
                $dk = (int) ceil(($v['kilit'] - time()) / 60);
                throw new ApiHatasi("Çok fazla hatalı deneme yapıldı. Lütfen {$dk} dakika sonra tekrar deneyin.", 429, 'hiz_siniri');
            }
        }
    }

    private static function hataSay(string $anahtar, int $sinir): void
    {
        $v = self::hizOku($anahtar);
        $v['sayi']++;
        if ($v['sayi'] >= $sinir) {
            $v['kilit'] = time() + self::KILIT_SURESI;
        }
        Api::guvenliYaz(self::hizDosyasi($anahtar), json_encode($v) ?: '{}');
    }

    private static function hizSifirla(string $anahtar): void
    {
        @unlink(self::hizDosyasi($anahtar));
    }

    private static function ip(): string
    {
        // Yalnızca sunucunun gördüğü adres; istemcinin gönderdiği X-Forwarded-For'a güvenilmez.
        return (string) ($_SERVER['REMOTE_ADDR'] ?? 'bilinmiyor');
    }

    /* ── Giriş / çıkış / durum ───────────────────────────────────────── */

    /** @return array<string,mixed> */
    public static function durum(): array
    {
        $k = self::gecerliKullanici(false);
        return [
            'girisYapildi' => $k !== null,
            'csrf' => self::csrf(),
            'kullanici' => $k ? self::disaAktar($k) : null,
        ];
    }

    /** @param array<string,mixed> $k @return array<string,mixed> */
    private static function disaAktar(array $k): array
    {
        return [
            'ad' => (string) ($k['ad'] ?? ''),
            'kullaniciAdi' => (string) ($k['kullanici_adi'] ?? ''),
            'rol' => (string) $k['rol'],
            'bostaDakika' => intdiv(self::bostaSaniye(), 60),
        ];
    }

    /** @param array<string,mixed> $g @return array<string,mixed> */
    public static function giris(array $g): array
    {
        $ad = trim((string) ($g['kullaniciAdi'] ?? ''));
        $sifre = (string) ($g['sifre'] ?? '');
        if ($ad === '' || $sifre === '' || strlen($ad) > 64 || strlen($sifre) > 1024) {
            throw new ApiHatasi('Kullanıcı adı ve şifre gerekli.', 400, 'eksik');
        }
        $ipAnahtari = 'ip:' . self::ip();
        $adAnahtari = 'kullanici:' . self::adAnahtari($ad);
        self::hizKilitliMi($ipAnahtari, $adAnahtari);

        $k = self::adlaBul(self::kullanicilar(), $ad);
        // Kullanıcı yoksa da aynı süre harcansın (kullanıcı adının varlığı sızdırılmaz).
        $ozet = $k['sifre'] ?? password_hash(bin2hex(random_bytes(8)), PASSWORD_DEFAULT);
        $dogru = password_verify($sifre, (string) $ozet);
        if (!$k || !$dogru || ($k['etkin'] ?? false) !== true) {
            self::hataSay($ipAnahtari, self::IP_HATA_SINIRI);
            self::hataSay($adAnahtari, self::AD_HATA_SINIRI);
            Api::gunluk('giris', 'Başarısız giriş', ['ad_ozeti' => substr(hash('sha256', self::adAnahtari($ad)), 0, 12), 'ip' => self::ip()]);
            throw new ApiHatasi('Kullanıcı adı veya şifre hatalı.', 401, 'giris_hatali');
        }
        self::hizSifirla($adAnahtari);

        if (password_needs_rehash((string) $k['sifre'], PASSWORD_DEFAULT)) {
            $yeni = password_hash($sifre, PASSWORD_DEFAULT);
            self::kullanicilariGuncelle(function (array $liste) use ($k, $yeni) {
                foreach ($liste as &$x) {
                    if ($x['id'] === $k['id']) {
                        $x['sifre'] = $yeni;
                    }
                }
                return $liste;
            });
        }

        // Oturum sabitleme önlemi: girişte yeni oturum kimliği, eski veriler silinir.
        session_regenerate_id(true);
        $_SESSION = [
            'uid' => (string) $k['id'],
            'surum' => (int) ($k['oturum_surumu'] ?? 1),
            'giris' => time(),
            'son' => time(),
            'csrf' => bin2hex(random_bytes(32)),
        ];
        Api::gunluk('giris', 'Giriş yapıldı', ['kullanici' => $k['id'], 'ip' => self::ip()]);
        return ['girisYapildi' => true, 'csrf' => $_SESSION['csrf'], 'kullanici' => self::disaAktar($k)];
    }

    public static function cikis(): void
    {
        $uid = $_SESSION['uid'] ?? null;
        $_SESSION = [];
        $p = session_get_cookie_params();
        setcookie(session_name(), '', [
            'expires' => time() - 3600,
            'path' => $p['path'],
            'secure' => $p['secure'],
            'httponly' => true,
            'samesite' => 'Strict',
        ]);
        session_destroy();
        if ($uid) {
            Api::gunluk('giris', 'Çıkış yapıldı', ['kullanici' => $uid]);
        }
    }

    /**
     * Oturumdaki kullanıcı; geçersizse oturum kapatılır.
     * @return array<string,mixed>|null
     */
    public static function gecerliKullanici(bool $zorunlu = true): ?array
    {
        if (self::$kullanici !== null) {
            return self::$kullanici;
        }
        $uid = $_SESSION['uid'] ?? null;
        $neden = null;
        $k = null;
        if (!is_string($uid)) {
            $neden = 'Oturum açılmamış.';
        } else {
            $k = self::kimlikleBul(self::kullanicilar(), $uid);
            $simdi = time();
            if (!$k || ($k['etkin'] ?? false) !== true) {
                $neden = 'Hesabınız devre dışı bırakıldı.';
            } elseif ((int) ($k['oturum_surumu'] ?? 1) !== (int) ($_SESSION['surum'] ?? -1)) {
                $neden = 'Oturumunuz sonlandırıldı (kullanıcı adı veya şifre değişmiş olabilir). Lütfen tekrar giriş yapın.';
            } elseif ($simdi - (int) ($_SESSION['son'] ?? 0) > self::bostaSaniye()) {
                $neden = 'Uzun süre işlem yapılmadığı için oturumunuz kapandı. Lütfen tekrar giriş yapın.';
            } elseif ($simdi - (int) ($_SESSION['giris'] ?? 0) > self::enUzunSaniye()) {
                $neden = 'Güvenlik nedeniyle oturum süreniz doldu. Lütfen tekrar giriş yapın.';
            }
        }
        if ($neden !== null) {
            if (is_string($uid)) {
                // Geçersiz oturumun verileri silinir; yeni bir anonim belirteç üretilir.
                session_regenerate_id(true);
                $_SESSION = ['csrf' => bin2hex(random_bytes(32))];
            }
            if ($zorunlu) {
                throw new ApiHatasi($neden, 401, 'oturum');
            }
            return null;
        }
        $_SESSION['son'] = time();
        self::$kullanici = $k;
        return $k;
    }

    /** @return array<string,mixed> */
    public static function yetkiIste(string $izin): array
    {
        $k = self::gecerliKullanici(true);
        $izinler = self::YETKILER[(string) ($k['rol'] ?? '')] ?? [];
        if (!in_array($izin, $izinler, true)) {
            Api::gunluk('guvenlik', 'Yetkisiz işlem', ['kullanici' => $k['id'] ?? '?', 'izin' => $izin]);
            throw new ApiHatasi('Bu işlem için yetkiniz yok.', 403, 'yetki');
        }
        return $k;
    }

    /* ── Hesap ayarları (yalnızca kendi hesabı) ──────────────────────── */

    /**
     * İstekte yalnızca izin verilen alanlar olabilir. Rol, kimlik, başka hesap vb. alan
     * gönderilirse istek reddedilir ve güvenlik günlüğüne yazılır.
     * @param array<string,mixed> $g @param list<string> $izinli
     */
    private static function alanlariDenetle(array $g, array $izinli): void
    {
        $fazla = array_diff(array_keys($g), $izinli);
        if ($fazla) {
            Api::gunluk('guvenlik', 'İzin verilmeyen hesap alanı', [
                'kullanici' => $_SESSION['uid'] ?? '-',
                'alanlar' => array_slice(array_map(fn($x) => substr((string) $x, 0, 30), array_values($fazla)), 0, 5),
            ]);
            throw new ApiHatasi('Bu bilgiler değiştirilemez. Yalnızca kendi ad soyadınızı, kullanıcı adınızı ve şifrenizi değiştirebilirsiniz.', 403, 'yetki');
        }
    }

    public static function kullaniciAdiSorunu(string $ad): ?string
    {
        if (!preg_match(self::KULLANICI_ADI_DESENI, $ad)) {
            return 'Kullanıcı adı 3–32 karakter olmalı; yalnızca İngilizce harf, rakam ve . _ - içerebilir, harf veya rakamla başlayıp bitmelidir.';
        }
        return null;
    }

    public static function sifreSorunu(string $sifre, string $kullaniciAdi): ?string
    {
        if (mb_strlen($sifre, 'UTF-8') < 12) {
            return 'Yeni şifre en az 12 karakter olmalı.';
        }
        if (strlen($sifre) > 200) {
            return 'Yeni şifre çok uzun.';
        }
        $kucuk = mb_strtolower($sifre, 'UTF-8');
        $anahtar = self::adAnahtari($kullaniciAdi);
        if (strlen($anahtar) >= 3 && strpos($kucuk, $anahtar) !== false) {
            return 'Şifre kullanıcı adınızı içermemeli.';
        }
        if (count(array_unique(preg_split('//u', $sifre, -1, PREG_SPLIT_NO_EMPTY) ?: [])) < 6) {
            return 'Şifre çok basit; en az 6 farklı karakter kullanın.';
        }
        foreach (['123456', 'qwerty', 'sifre', 'şifre', 'password', 'parola', 'teknomusavir', 'argetekno'] as $yasak) {
            if (strpos($kucuk, $yasak) !== false) {
                return 'Şifre kolay tahmin edilebilir bir ifade içeriyor.';
            }
        }
        return null;
    }

    /** Mevcut şifre doğrulaması (hatalı denemeler giriş sınırına sayılır). @param array<string,mixed> $k */
    private static function mevcutSifreDogrula(array $k, string $sifre): void
    {
        $anahtar = 'kullanici:' . self::adAnahtari((string) $k['kullanici_adi']);
        self::hizKilitliMi('ip:' . self::ip(), $anahtar);
        if ($sifre === '' || strlen($sifre) > 1024 || !password_verify($sifre, (string) $k['sifre'])) {
            self::hataSay($anahtar, self::AD_HATA_SINIRI);
            self::hataSay('ip:' . self::ip(), self::IP_HATA_SINIRI);
            throw new ApiHatasi('Mevcut şifre hatalı.', 400, 'sifre_hatali');
        }
    }

    /**
     * Oturumdaki kullanıcının kaydını kilit altında GÜNCEL hâliyle okuyup değiştirir.
     * Bu arada başka bir oturum hesabı değiştirdiyse (oturum sürümü farklıysa) hiçbir şey
     * yazılmaz: eş zamanlı güncellemelerde veri kaybı olmaz.
     * @param array<string,mixed> $k @param callable(array<string,mixed>, list<array<string,mixed>>):array<string,mixed> $degistir
     * @return array<string,mixed> güncel kayıt
     */
    private static function kendiHesabiniGuncelle(array $k, callable $degistir): array
    {
        $sonuc = null;
        self::kullanicilariGuncelle(function (array $liste) use ($k, $degistir, &$sonuc) {
            foreach ($liste as $i => $x) {
                if (($x['id'] ?? null) !== $k['id']) {
                    continue;
                }
                if ((int) ($x['oturum_surumu'] ?? 1) !== (int) ($k['oturum_surumu'] ?? 1) || ($x['etkin'] ?? false) !== true) {
                    throw new ApiHatasi('Hesap bilgileriniz bu arada başka bir oturumdan değiştirildi. Lütfen tekrar giriş yapın.', 409, 'hesap_degisti');
                }
                // Değişmez alanlar korunur: kimlik, rol, etkinlik, oluşturulma.
                $yeni = $degistir($x, $liste);
                foreach (['id', 'rol', 'etkin', 'olusturuldu'] as $sabit) {
                    if (array_key_exists($sabit, $x)) {
                        $yeni[$sabit] = $x[$sabit];
                    }
                }
                $liste[$i] = $sonuc = $yeni;
                return $liste;
            }
            throw new ApiHatasi('Hesap bulunamadı. Lütfen tekrar giriş yapın.', 401, 'oturum');
        });
        return $sonuc;
    }

    /** Kullanıcı adı veya şifre değişti: tüm oturumlar kapandı; bu oturum da kapatılır. */
    private static function yenidenGirisIste(string $olay, string $uid): array
    {
        Api::gunluk('giris', $olay, ['kullanici' => $uid]);
        self::cikis();
        return ['tamam' => true, 'yenidenGiris' => true];
    }

    /** @param array<string,mixed> $g @return array<string,mixed> */
    public static function adSoyadDegistir(array $g): array
    {
        $k = self::gecerliKullanici(true);
        self::alanlariDenetle($g, ['ad']);
        $ad = trim(preg_replace('/\s+/u', ' ', (string) ($g['ad'] ?? '')) ?? '');
        if (mb_strlen($ad, 'UTF-8') < 2 || mb_strlen($ad, 'UTF-8') > 80 || !preg_match('/^[\p{L}\p{M} .\'-]+$/u', $ad)) {
            throw new ApiHatasi('Ad soyad 2–80 karakter olmalı ve yalnızca harf, boşluk, nokta, kesme işareti veya tire içermeli.', 400, 'ad_gecersiz');
        }
        $yeni = self::kendiHesabiniGuncelle($k, function (array $x) use ($ad) {
            $x['ad'] = $ad;
            return $x;
        });
        self::$kullanici = null;
        Api::gunluk('giris', 'Ad soyad değiştirildi', ['kullanici' => $k['id']]);
        return ['tamam' => true, 'kullanici' => self::disaAktar($yeni)];
    }

    /** @param array<string,mixed> $g @return array<string,mixed> */
    public static function kullaniciAdiDegistir(array $g): array
    {
        $k = self::gecerliKullanici(true);
        self::alanlariDenetle($g, ['yeniKullaniciAdi', 'sifre']);
        self::mevcutSifreDogrula($k, (string) ($g['sifre'] ?? ''));
        $yeniAd = trim((string) ($g['yeniKullaniciAdi'] ?? ''));
        $sorun = self::kullaniciAdiSorunu($yeniAd);
        if ($sorun) {
            throw new ApiHatasi($sorun, 400, 'ad_gecersiz');
        }
        if ($yeniAd === (string) $k['kullanici_adi']) {
            throw new ApiHatasi('Yeni kullanıcı adı mevcut kullanıcı adınızla aynı.', 400, 'ad_ayni');
        }
        self::kendiHesabiniGuncelle($k, function (array $x, array $liste) use ($yeniAd) {
            $diger = self::adlaBul($liste, $yeniAd);
            if ($diger !== null && $diger['id'] !== $x['id']) {
                throw new ApiHatasi('Bu kullanıcı adı başka bir hesap tarafından kullanılıyor. Farklı bir kullanıcı adı seçin.', 409, 'ad_kullaniliyor');
            }
            $x['kullanici_adi'] = $yeniAd;
            $x['oturum_surumu'] = (int) ($x['oturum_surumu'] ?? 1) + 1;
            $x['ad_degisti'] = gmdate('c');
            return $x;
        });
        return self::yenidenGirisIste('Kullanıcı adı değiştirildi', (string) $k['id']);
    }

    /** @param array<string,mixed> $g @return array<string,mixed> */
    public static function sifreDegistir(array $g): array
    {
        $k = self::gecerliKullanici(true);
        self::alanlariDenetle($g, ['eskiSifre', 'yeniSifre']);
        $eski = (string) ($g['eskiSifre'] ?? '');
        $yeni = (string) ($g['yeniSifre'] ?? '');
        self::mevcutSifreDogrula($k, $eski);
        if ($eski === $yeni) {
            throw new ApiHatasi('Yeni şifre eskisinden farklı olmalı.', 400, 'sifre_ayni');
        }
        $sorun = self::sifreSorunu($yeni, (string) $k['kullanici_adi']);
        if ($sorun) {
            throw new ApiHatasi($sorun, 400, 'sifre_zayif');
        }
        $ozet = password_hash($yeni, PASSWORD_DEFAULT);
        self::kendiHesabiniGuncelle($k, function (array $x) use ($ozet) {
            $x['sifre'] = $ozet;
            $x['oturum_surumu'] = (int) ($x['oturum_surumu'] ?? 1) + 1;
            $x['sifre_degisti'] = gmdate('c');
            return $x;
        });
        return self::yenidenGirisIste('Şifre değiştirildi', (string) $k['id']);
    }
}
