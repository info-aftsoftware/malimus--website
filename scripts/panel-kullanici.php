<?php
/**
 * Panel hesap yönetimi (yalnızca komut satırından; web'den çalıştırılamaz).
 * Herkese açık kayıt yoktur: hesapları yalnızca geliştirici bu komutla oluşturur.
 *
 *   php panel-kullanici.php ekle <kullanici_adi> "<Ad Soyad>" <musteri|gelistirici> [--sifre-uret]
 *   php panel-kullanici.php sifre <kullanici_adi> [--sifre-uret]   (şifre sıfırlama; açık oturumlar kapanır, giriş kilidi kalkar)
 *   php panel-kullanici.php kapat <kullanici_adi>                  (devre dışı bırakır; açık oturumlar kapanır)
 *   php panel-kullanici.php ac <kullanici_adi>
 *   php panel-kullanici.php oturumlari-kapat <kullanici_adi>
 *   php panel-kullanici.php sil <kullanici_adi>
 *   php panel-kullanici.php liste
 *
 * --sifre-uret: kriptografik olarak güvenli 24 karakterlik şifre üretir ve YALNIZCA BİR KEZ
 *   doğrudan terminale (/dev/tty) yazar. Şifre dosyaya, günlüğe veya komut geçmişine yazılmaz;
 *   çıktı bir dosyaya yönlendirilse bile şifre oraya gitmez. Terminal yoksa komut reddedilir.
 * --sifre-uret verilmezse şifre gizli olarak sorulur (ekrana yazılmaz).
 *
 * Kullanıcı adları büyük/küçük harfe duyarsız olarak benzersizdir. Hesabın dahili kimliği
 * ("id") kullanıcı adından bağımsızdır ve hiç değişmez.
 *
 * Ayar dosyası: --ayar=/yol/cms-api-config.php (varsayılan: proje kökündeki cms-api-config.php)
 * Şifre etkileşimsiz verilecekse (yalnızca yerel test/otomasyon): PANEL_SIFRE ortam değişkeni.
 *
 * Bu dosya canlıda tek başına (public_html dışında) çalışır; kurallar sunucudaki
 * public/cms-api/_lib/Oturum.php ile aynıdır.
 */
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

define('ARGE_API', true);
const KULLANICI_ADI_DESENI = '/^[A-Za-z0-9](?:[A-Za-z0-9._-]{1,30})[A-Za-z0-9]$/';
const ROLLER = ['musteri', 'gelistirici'];

$ayarYolu = dirname(__DIR__) . '/cms-api-config.php';
$sifreUret = false;
$arg = [];
foreach (array_slice($argv, 1) as $a) {
    if (strpos($a, '--ayar=') === 0) {
        $ayarYolu = substr($a, 7);
    } elseif ($a === '--sifre-uret') {
        $sifreUret = true;
    } else {
        $arg[] = $a;
    }
}

function hata(string $mesaj): never
{
    fwrite(STDERR, $mesaj . "\n");
    exit(1);
}

if (!is_file($ayarYolu)) {
    hata("Ayar dosyası bulunamadı: $ayarYolu");
}
$ayar = require $ayarYolu;
$veri = rtrim((string) $ayar['veri_klasoru'], '/');
if (!is_dir($veri)) {
    mkdir($veri, 0700, true);
}
umask(0077);
$dosya = $veri . '/kullanicilar.json';

function adAnahtari(string $ad): string
{
    return strtolower(trim($ad));
}

/** @return list<array<string,mixed>> */
function oku(string $dosya): array
{
    $v = is_file($dosya) ? json_decode((string) file_get_contents($dosya), true) : null;
    return is_array($v['kullanicilar'] ?? null) ? array_values($v['kullanicilar']) : [];
}

/**
 * Oku-değiştir-yaz tek kilit altında (paneldeki eş zamanlı hesap güncellemeleriyle aynı kilit):
 * araya giren değişiklik kaybolmaz. Yazım atomiktir (geçici dosya + rename).
 */
function guncelle(string $dosya, callable $degistir): void
{
    $kilit = fopen(dirname($dosya) . '/kullanicilar.lock', 'c');
    if ($kilit === false || !flock($kilit, LOCK_EX)) {
        hata('Kullanıcı dosyası kilitlenemedi.');
    }
    try {
        $liste = $degistir(oku($dosya));
        $gecici = $dosya . '.' . bin2hex(random_bytes(4)) . '.tmp';
        file_put_contents($gecici, json_encode(['kullanicilar' => array_values($liste)], JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) . "\n");
        chmod($gecici, 0600);
        rename($gecici, $dosya);
    } finally {
        flock($kilit, LOCK_UN);
        fclose($kilit);
    }
}

function bul(array $liste, string $ad): int
{
    foreach ($liste as $i => $k) {
        if (adAnahtari((string) ($k['kullanici_adi'] ?? '')) === adAnahtari($ad)) {
            return $i;
        }
    }
    hata("Kullanıcı bulunamadı: $ad");
}

function sifreSorunu(string $sifre, string $kullaniciAdi): ?string
{
    if (mb_strlen($sifre, 'UTF-8') < 12) return 'Şifre en az 12 karakter olmalı.';
    if (strlen($sifre) > 200) return 'Şifre çok uzun.';
    $kucuk = mb_strtolower($sifre, 'UTF-8');
    $anahtar = adAnahtari($kullaniciAdi);
    if (strlen($anahtar) >= 3 && strpos($kucuk, $anahtar) !== false) return 'Şifre kullanıcı adını içermemeli.';
    if (count(array_unique(preg_split('//u', $sifre, -1, PREG_SPLIT_NO_EMPTY) ?: [])) < 6) return 'Şifre çok basit; en az 6 farklı karakter kullanın.';
    foreach (['123456', 'qwerty', 'sifre', 'şifre', 'password', 'parola', 'teknomusavir', 'argetekno'] as $yasak) {
        if (strpos($kucuk, $yasak) !== false) return 'Şifre kolay tahmin edilebilir bir ifade içeriyor.';
    }
    return null;
}

/** Kriptografik olarak güvenli şifre (random_int → CSPRNG); karışabilen karakterler (0/O, 1/l/I) yok. */
function guvenliSifre(string $kullaniciAdi, int $uzunluk = 24): string
{
    $gruplar = ['ABCDEFGHJKLMNPQRSTUVWXYZ', 'abcdefghijkmnopqrstuvwxyz', '23456789', '-_.!@#%+='];
    $hepsi = implode('', $gruplar);
    do {
        $s = [];
        foreach ($gruplar as $g) {
            $s[] = $g[random_int(0, strlen($g) - 1)];
        }
        while (count($s) < $uzunluk) {
            $s[] = $hepsi[random_int(0, strlen($hepsi) - 1)];
        }
        for ($i = count($s) - 1; $i > 0; $i--) {
            $j = random_int(0, $i);
            [$s[$i], $s[$j]] = [$s[$j], $s[$i]];
        }
        $sifre = implode('', $s);
    } while (sifreSorunu($sifre, $kullaniciAdi) !== null);
    return $sifre;
}

/** Üretilen şifreyi yalnızca doğrudan terminale bir kez yazar (stdout yönlendirilse bile dosyaya gitmez). */
function terminaleGoster(string $sifre, string $kullaniciAdi): void
{
    $tty = @fopen('/dev/tty', 'w');
    if ($tty === false) {
        hata('Terminal bulunamadı: üretilen şifre güvenli biçimde gösterilemez.');
    }
    fwrite($tty, "\n  ┌─ YALNIZCA BİR KEZ GÖSTERİLİR ─────────────────────────\n");
    fwrite($tty, "  │ Kullanıcı adı : $kullaniciAdi\n");
    fwrite($tty, "  │ Şifre         : $sifre\n");
    fwrite($tty, "  └───────────────────────────────────────────────────────\n");
    fwrite($tty, "  Şifreyi müşteriye güvenli bir kanalla iletin; dosyaya kaydetmeyin.\n");
    fwrite($tty, "  Ardından ekranı temizleyin: clear\n\n");
    fclose($tty);
}

/** Üretilecekse önce terminal var mı denetlenir: hesap, şifresi gösterilemeden oluşturulmasın. */
function terminalVarMi(): void
{
    $tty = @fopen('/dev/tty', 'w');
    if ($tty === false) {
        hata('Terminal bulunamadı: --sifre-uret yalnızca doğrudan bir (SSH) terminalinde çalışır. Hiçbir değişiklik yapılmadı.');
    }
    fclose($tty);
}

function sifreAl(string $soru, string $kullaniciAdi, bool $uret): string
{
    if ($uret) {
        terminalVarMi();
        return guvenliSifre($kullaniciAdi);
    }
    $ortam = getenv('PANEL_SIFRE');
    if (is_string($ortam) && $ortam !== '') {
        $s = $ortam;
    } else {
        fwrite(STDOUT, $soru);
        $tty = DIRECTORY_SEPARATOR === '/' && stream_isatty(STDIN);
        if ($tty) system('stty -echo');
        $s = rtrim((string) fgets(STDIN), "\r\n");
        if ($tty) system('stty echo');
        fwrite(STDOUT, "\n");
    }
    if ($sorun = sifreSorunu($s, $kullaniciAdi)) {
        hata($sorun);
    }
    return $s;
}

/** Hatalı giriş kilidi (sunucudaki Oturum ile aynı anahtar) kaldırılır: sıfırlanan hesap hemen kullanılabilir. */
function girisKilidiniKaldir(string $veri, string $kullaniciAdi): void
{
    @unlink($veri . '/hiz/' . hash('sha256', 'kullanici:' . adAnahtari($kullaniciAdi)) . '.json');
}

$komut = $arg[0] ?? '';
$adArg = trim($arg[1] ?? '');

switch ($komut) {
    case 'ekle':
        $adSoyad = trim(preg_replace('/\s+/u', ' ', $arg[2] ?? '') ?? '');
        $rol = $arg[3] ?? '';
        if (!preg_match(KULLANICI_ADI_DESENI, $adArg) || mb_strlen($adSoyad, 'UTF-8') < 2 || mb_strlen($adSoyad, 'UTF-8') > 80 || !in_array($rol, ROLLER, true)) {
            hata("Kullanım: ekle <kullanici_adi> \"<Ad Soyad>\" <musteri|gelistirici> [--sifre-uret]\n"
                . "Kullanıcı adı 3–32 karakter; İngilizce harf, rakam ve . _ - (harf/rakamla başlayıp biter).");
        }
        foreach (oku($dosya) as $k) {
            if (adAnahtari((string) ($k['kullanici_adi'] ?? '')) === adAnahtari($adArg)) {
                hata('Bu kullanıcı adı zaten kayıtlı (büyük/küçük harf farkı gözetilmez).');
            }
        }
        $sifre = sifreAl('Şifre: ', $adArg, $sifreUret);
        guncelle($dosya, function (array $liste) use ($adArg, $adSoyad, $rol, $sifre) {
            foreach ($liste as $k) {
                if (adAnahtari((string) ($k['kullanici_adi'] ?? '')) === adAnahtari($adArg)) {
                    hata('Bu kullanıcı adı zaten kayıtlı.');
                }
            }
            $liste[] = [
                'id' => 'k' . bin2hex(random_bytes(6)),
                'kullanici_adi' => $adArg,
                'ad' => $adSoyad,
                'rol' => $rol,
                'sifre' => password_hash($sifre, PASSWORD_DEFAULT),
                'etkin' => true,
                'oturum_surumu' => 1,
                'olusturuldu' => gmdate('c'),
            ];
            return $liste;
        });
        echo "Kullanıcı eklendi: $adArg ($rol)\n";
        if ($sifreUret) {
            terminaleGoster($sifre, $adArg);
        }
        break;

    case 'sifre':
        $liste = oku($dosya);
        $gercekAd = (string) $liste[bul($liste, $adArg)]['kullanici_adi'];
        $sifre = sifreAl('Yeni şifre: ', $gercekAd, $sifreUret);
        guncelle($dosya, function (array $liste) use ($adArg, $sifre) {
            $i = bul($liste, $adArg);
            $liste[$i]['sifre'] = password_hash($sifre, PASSWORD_DEFAULT);
            $liste[$i]['oturum_surumu'] = (int) ($liste[$i]['oturum_surumu'] ?? 1) + 1;
            $liste[$i]['sifre_degisti'] = gmdate('c');
            return $liste;
        });
        girisKilidiniKaldir($veri, $gercekAd);
        echo "Şifre sıfırlandı; açık oturumlar kapatıldı, hatalı giriş kilidi kaldırıldı.\n";
        if ($sifreUret) {
            terminaleGoster($sifre, $gercekAd);
        }
        break;

    case 'kapat':
    case 'ac':
    case 'oturumlari-kapat':
        guncelle($dosya, function (array $liste) use ($adArg, $komut) {
            $i = bul($liste, $adArg);
            if ($komut !== 'oturumlari-kapat') {
                $liste[$i]['etkin'] = $komut === 'ac';
            }
            $liste[$i]['oturum_surumu'] = (int) ($liste[$i]['oturum_surumu'] ?? 1) + 1;
            return $liste;
        });
        echo ['kapat' => 'Hesap devre dışı bırakıldı; açık oturumlar kapatıldı.', 'ac' => 'Hesap etkinleştirildi.', 'oturumlari-kapat' => 'Açık oturumlar kapatıldı.'][$komut], "\n";
        break;

    case 'sil':
        guncelle($dosya, function (array $liste) use ($adArg) {
            array_splice($liste, bul($liste, $adArg), 1);
            return $liste;
        });
        echo "Kullanıcı silindi.\n";
        break;

    case 'liste':
        printf("%-24s %-12s %-8s %-16s %s\n", 'KULLANICI ADI', 'ROL', 'DURUM', 'KİMLİK', 'AD SOYAD');
        foreach (oku($dosya) as $k) {
            printf("%-24s %-12s %-8s %-16s %s\n", $k['kullanici_adi'] ?? '(yok)', $k['rol'], ($k['etkin'] ?? false) ? 'etkin' : 'KAPALI', $k['id'], $k['ad'] ?? '');
        }
        break;

    default:
        hata('Komutlar: ekle, sifre, kapat, ac, oturumlari-kapat, sil, liste  (ayrıntı: dosyanın başındaki açıklama)');
}
