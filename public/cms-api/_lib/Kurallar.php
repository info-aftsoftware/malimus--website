<?php
/**
 * İzin verilen dosya yolları ve içerik doğrulama kuralları (sunucu tarafı).
 *
 * Varsayılan: REDDET. Yalnızca şunlara izin verilir:
 *   - sema.json'da tanımlı içerik dosyaları (content/ayarlar/*.json, content/sayfalar/*.json)
 *   - makale klasörü: content/makaleler/<kisa-ad>.json
 *   - görseller: public/uploads/<ad>.<jpg|jpeg|png|webp|gif|avif>
 *   - (yalnızca okuma) public/ kökündeki mevcut temel görseller (logo, ekip fotoğrafları)
 *
 * İçerik verisi config.yml'den üretilen şemaya göre doğrulanır (scripts/cms-sema.mjs):
 * bilinmeyen alan, yanlış tür, eksik zorunlu alan, geçersiz seçenek, HTML etiketi,
 * güvensiz bağlantı ve olmayan görsel reddedilir. Tarayıcıdaki denetimlere güvenilmez.
 */
declare(strict_types=1);

if (!defined('ARGE_API')) {
    http_response_code(404);
    exit;
}

final class Kurallar
{
    public const MEDYA_KLASORU = 'public/uploads';

    /**
     * Medya kütüphanesinde SALT OKUNUR gösterilen mevcut site görselleri (açık izin listesi).
     * Yalnızca okunur ve seçilebilir; üzerine yazılamaz, silinemez (yazma yolu public/uploads'tır).
     */
    public const SALT_OKUNUR_GORSELLER = ['public/logo.png', 'public/kemal-kokden.webp', 'public/saadet-durukan-2026.jpg'];
    public const GORSEL_UZANTILARI = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'avif'];
    public const EN_BUYUK_GORSEL = 5 * 1024 * 1024;
    public const EN_BUYUK_KENAR = 8000;
    public const EN_BUYUK_PIKSEL = 40000000;
    public const EN_BUYUK_ICERIK_DOSYASI = 512 * 1024;
    public const EN_BUYUK_METIN = 20000;
    /** Site ile aynı kural: site içi "/", güvenli dış adresler. */
    public const GUVENLI_ADRES = '~^(/(?![/\\\\])|#|https?://|mailto:|tel:)~i';
    private const KISA_AD = '[a-z0-9]+(?:-[a-z0-9]+)*';

    /** @var array<string,mixed>|null */
    private static ?array $sema = null;

    /** @return array<string,mixed> */
    public static function sema(): array
    {
        if (self::$sema === null) {
            $v = json_decode((string) file_get_contents(__DIR__ . '/sema.json'), true);
            if (!is_array($v) || empty($v['dosyalar'])) {
                throw new ApiHatasi('İçerik şeması okunamadı. Geliştiriciye bildirin.', 500, 'sunucu');
            }
            self::$sema = $v;
        }
        return self::$sema;
    }

    /* ── Yol denetimi ────────────────────────────────────────────────── */

    /** Kodlama/dizin dışı çıkma girişimleri: herhangi biri varsa yol reddedilir. */
    private static function hamYolDenetle(mixed $yol): string
    {
        if (!is_string($yol) || $yol === '' || strlen($yol) > 200) {
            throw self::yolHatasi();
        }
        if (preg_match('~[\x00-\x1f\x7f%\\\\]|\.\.|//|^/|/$|^\.|/\.~', $yol) || !mb_check_encoding($yol, 'ASCII')) {
            Api::gunluk('guvenlik', 'Geçersiz yol denemesi', ['yol' => substr(preg_replace('/[^\x20-\x7e]/', '?', $yol) ?? '', 0, 120)]);
            throw self::yolHatasi();
        }
        return $yol;
    }

    private static function yolHatasi(): ApiHatasi
    {
        return new ApiHatasi('Bu dosyaya erişim izni yok.', 403, 'yol');
    }

    /** Düzenlenebilir içerik dosyası mı? Değilse hata. @return array{tur:string,sema:array<string,mixed>} */
    public static function icerikYolu(mixed $yol): array
    {
        $yol = self::hamYolDenetle($yol);
        $s = self::sema();
        if (isset($s['dosyalar'][$yol])) {
            return ['tur' => 'dosya', 'sema' => $s['dosyalar'][$yol]];
        }
        foreach ($s['klasorler'] as $klasor => $k) {
            if (preg_match('~^' . preg_quote($klasor, '~') . '/' . self::KISA_AD . '\.' . preg_quote($k['uzanti'], '~') . '$~', $yol)) {
                return ['tur' => 'klasor', 'klasor' => $klasor, 'sema' => $k];
            }
        }
        throw self::yolHatasi();
    }

    public static function klasorMu(mixed $klasor): bool
    {
        return is_string($klasor) && isset(self::sema()['klasorler'][$klasor]);
    }

    /** Yazılabilir görsel yolu: public/uploads/<ad>.<uzantı> (tek nokta → çift uzantı yok). */
    public static function medyaYolu(mixed $yol): string
    {
        $yol = self::hamYolDenetle($yol);
        if (!preg_match('~^public/uploads/[A-Za-z0-9][A-Za-z0-9_-]{0,120}\.([A-Za-z0-9]{2,5})$~', $yol, $m)
            || !in_array(strtolower($m[1]), self::GORSEL_UZANTILARI, true)) {
            throw new ApiHatasi('Yalnızca uploads klasörüne JPG, PNG, WebP, GIF veya AVIF görsel yüklenebilir.', 403, 'yol');
        }
        return $yol;
    }

    /** Yalnızca okunabilir temel görsel (public/ kökü): logo, ekip fotoğrafı vb. */
    public static function okunurGorselYolu(mixed $yol): string
    {
        $yol = self::hamYolDenetle($yol);
        if (preg_match('~^public/uploads/~', $yol)) {
            return self::medyaYolu($yol);
        }
        if (!preg_match('~^public/[A-Za-z0-9][A-Za-z0-9_-]{0,120}\.(jpg|jpeg|png|webp|gif|avif)$~i', $yol)) {
            throw self::yolHatasi();
        }
        return $yol;
    }

    /**
     * public/uploads dışındaki site görseli mi (logo, ekip fotoğrafı vb.)? Depo yolu
     * ("public/logo.png") veya site adresi ("/logo.png") olabilir. Bu görseller panelden silinemez.
     */
    public static function temelGorselMi(mixed $yol): bool
    {
        if (!is_string($yol)) {
            return false;
        }
        $depoYolu = strpos($yol, '/') === 0 ? self::gorselAdresindenYol($yol) : $yol;
        return is_string($depoYolu)
            && preg_match('~^public/[A-Za-z0-9][A-Za-z0-9_-]{0,120}\.(jpg|jpeg|png|webp|gif|avif)$~i', $depoYolu) === 1;
    }

    public static function temelGorselMesaji(string $yol): string
    {
        return '“' . basename($yol) . '” sitenin temel görsellerinden biridir (logo, ekip fotoğrafı vb.) ve panelden silinemez. '
            . 'Değiştirmek için ilgili alanda yeni bir görsel seçin.';
    }

    /** Sitedeki görsel adresi ("/uploads/x.png") → depo yolu ("public/uploads/x.png"). */
    public static function gorselAdresindenYol(string $adres): ?string
    {
        if (!preg_match('~^/([A-Za-z0-9][A-Za-z0-9_/-]{0,200}\.[A-Za-z0-9]{2,5})$~', $adres, $m) || strpos($m[1], '..') !== false) {
            return null;
        }
        return 'public/' . $m[1];
    }

    /* ── Görsel dosyası ──────────────────────────────────────────────── */

    /** Uzantı, dosya imzası, gerçek görsel boyutu ve gömülü betik denetimi. */
    public static function gorselDenetle(string $yol, string $bayt): void
    {
        $ad = basename($yol);
        $uzanti = strtolower(pathinfo($ad, PATHINFO_EXTENSION));
        $boyut = strlen($bayt);
        if ($boyut === 0) {
            throw new ApiHatasi("“{$ad}” boş bir dosya.", 422, 'gorsel');
        }
        if ($boyut > self::EN_BUYUK_GORSEL) {
            throw new ApiHatasi("“{$ad}” çok büyük (en fazla 5 MB).", 413, 'gorsel');
        }
        $imza = null;
        if (strncmp($bayt, "\x89PNG\r\n\x1a\n", 8) === 0) {
            $imza = 'png';
        } elseif (strncmp($bayt, "\xFF\xD8\xFF", 3) === 0) {
            $imza = 'jpg';
        } elseif (strncmp($bayt, 'GIF87a', 6) === 0 || strncmp($bayt, 'GIF89a', 6) === 0) {
            $imza = 'gif';
        } elseif (substr($bayt, 0, 4) === 'RIFF' && substr($bayt, 8, 4) === 'WEBP') {
            $imza = 'webp';
        } elseif (substr($bayt, 4, 4) === 'ftyp' && in_array(substr($bayt, 8, 4), ['avif', 'avis'], true)) {
            $imza = 'avif';
        }
        $beklenen = $uzanti === 'jpeg' ? 'jpg' : $uzanti;
        if ($imza === null || $imza !== $beklenen) {
            throw new ApiHatasi("“{$ad}” gerçek bir {$uzanti} görseli değil veya dosya uzantısı içeriğiyle uyuşmuyor.", 422, 'gorsel');
        }
        if (preg_match('~<\?php|<\?=|<script|<svg|<html|<iframe~i', $bayt)) {
            throw new ApiHatasi("“{$ad}” içinde görsel olmayan kod bulundu; yüklenemez.", 422, 'gorsel');
        }
        if ($imza !== 'avif') {
            $bilgi = @getimagesizefromstring($bayt);
            if ($bilgi === false || empty($bilgi[0]) || empty($bilgi[1])) {
                throw new ApiHatasi("“{$ad}” okunamadı; bozuk bir görsel olabilir.", 422, 'gorsel');
            }
            if ($bilgi[0] > self::EN_BUYUK_KENAR || $bilgi[1] > self::EN_BUYUK_KENAR || $bilgi[0] * $bilgi[1] > self::EN_BUYUK_PIKSEL) {
                throw new ApiHatasi("“{$ad}” çok büyük boyutlu (en fazla 8000 × 8000 piksel).", 422, 'gorsel');
            }
        }
    }

    /* ── İçerik verisi ───────────────────────────────────────────────── */

    /** Kalın/vurgu işaretleri dengesi (panel.js metinSorunu ile aynı kural). */
    public static function metinSorunu(string $m): ?string
    {
        $kalin = substr_count($m, '**');
        if ($kalin % 2 === 1) {
            return 'kalın yazı işareti kapanmamış (** … **)';
        }
        if (substr_count($m, '[[') !== substr_count($m, ']]')) {
            return 'vurgu işaretleri eşleşmiyor ([[ … ]])';
        }
        return null;
    }

    /**
     * Bir içerik dosyasının ham metnini ayrıştırır ve şemaya göre doğrular.
     * @param array<string,mixed> $sema
     * @return array<string,mixed> çözümlenen veri
     */
    public static function icerikDogrula(string $yol, string $ham, array $sema, Baglam $b): array
    {
        if (strlen($ham) > self::EN_BUYUK_ICERIK_DOSYASI) {
            throw new ApiHatasi('İçerik çok büyük.', 413, 'cok_buyuk');
        }
        try {
            $veri = json_decode($ham, true, 64, JSON_THROW_ON_ERROR);
        } catch (JsonException $e) {
            throw new ApiHatasi('Kaydedilecek veri okunamadı.', 422, 'json');
        }
        if (!is_array($veri) || ($veri !== [] && array_is_list($veri))) {
            throw new ApiHatasi('Kaydedilecek veri okunamadı.', 422, 'json');
        }
        $hatalar = [];
        self::nesne($veri, $sema['alanlar'], '', $hatalar, $b);
        if ($hatalar) {
            $ilk = array_slice(array_unique($hatalar), 0, 4);
            $ek = count($hatalar) > 4 ? ' (ve ' . (count($hatalar) - 4) . ' sorun daha)' : '';
            throw new ApiHatasi('Kaydedilmedi, içerikte düzeltilmesi gereken yerler var: ' . implode(' · ', $ilk) . $ek, 422, 'dogrulama');
        }
        return $veri;
    }

    /**
     * @param array<string,mixed> $veri
     * @param list<array<string,mixed>> $alanlar
     * @param list<string> $hatalar
     */
    private static function nesne(array $veri, array $alanlar, string $ust, array &$hatalar, Baglam $b, ?string $turAnahtari = null): void
    {
        $tanimli = [];
        foreach ($alanlar as $a) {
            $tanimli[$a['ad']] = $a;
        }
        foreach (array_keys($veri) as $anahtar) {
            if ((string) $anahtar === $turAnahtari) {
                continue;
            }
            if (!isset($tanimli[(string) $anahtar])) {
                $hatalar[] = ($ust ? $ust . ' → ' : '') . "“{$anahtar}” bu bölüme ait bir alan değil";
            }
        }
        foreach ($tanimli as $ad => $a) {
            $etiket = ($ust ? $ust . ' → ' : '') . $a['etiket'];
            self::alan(array_key_exists($ad, $veri) ? $veri[$ad] : null, array_key_exists($ad, $veri), $a, $etiket, $hatalar, $b);
        }
    }

    /**
     * @param mixed $v
     * @param array<string,mixed> $a
     * @param list<string> $hatalar
     */
    private static function alan($v, bool $var, array $a, string $etiket, array &$hatalar, Baglam $b): void
    {
        $tur = (string) $a['tur'];
        $bos = !$var || $v === null || $v === '' || (is_array($v) && $v === []);
        if ($bos) {
            if (!empty($a['zorunlu']) && !in_array($tur, ['boolean', 'hidden'], true)) {
                $hatalar[] = "{$etiket}: boş bırakılamaz";
            }
            return;
        }
        switch ($tur) {
            case 'string':
            case 'text':
            case 'markdown':
            case 'bicimliMetin':
            case 'vurguluBaslik':
            case 'kategoriKimligi':
            case 'baglanti':
            case 'ikon':
            case 'hidden':
                if (!is_string($v)) {
                    $hatalar[] = "{$etiket}: metin olmalı";
                    return;
                }
                self::metin($v, $a, $etiket, $hatalar);
                if ($tur === 'baglanti' && !preg_match(self::GUVENLI_ADRES, trim($v))) {
                    $hatalar[] = "{$etiket}: güvenli bir bağlantı değil (“/” veya “https://” ile başlamalı)";
                }
                if ($tur === 'kategoriKimligi' && !preg_match('~^' . self::KISA_AD . '$~', $v)) {
                    $hatalar[] = "{$etiket}: geçersiz kategori kimliği";
                }
                if ($tur === 'ikon' && !in_array($v, (array) ($a['secenekler'] ?? self::sema()['secenekler']['ikonlar'] ?? []), true)) {
                    $hatalar[] = "{$etiket}: “{$v}” geçerli bir ikon değil";
                }
                break;
            case 'boolean':
                if (!is_bool($v)) {
                    $hatalar[] = "{$etiket}: açık/kapalı değeri olmalı";
                }
                break;
            case 'number':
                if (!is_int($v) && !is_float($v)) {
                    $hatalar[] = "{$etiket}: sayı olmalı";
                    return;
                }
                if (($a['deger_turu'] ?? '') === 'int' && !is_int($v)) {
                    $hatalar[] = "{$etiket}: tam sayı olmalı";
                }
                if (isset($a['min']) && $v < $a['min']) {
                    $hatalar[] = "{$etiket}: en az {$a['min']} olmalı";
                }
                if (isset($a['max']) && $v > $a['max']) {
                    $hatalar[] = "{$etiket}: en fazla {$a['max']} olabilir";
                }
                break;
            case 'datetime':
                if (!is_string($v) || !preg_match('~^\d{4}-\d{2}-\d{2}(?:[T ][0-9:.]+(?:Z|[+-]\d{2}:?\d{2})?)?$~', $v) || strtotime(substr($v, 0, 10)) === false) {
                    $hatalar[] = "{$etiket}: geçerli bir tarih değil";
                }
                break;
            case 'select':
                $degerler = !empty($a['cok']) ? (is_array($v) ? $v : [null]) : [$v];
                foreach ($degerler as $d) {
                    if (!is_string($d) || !in_array($d, (array) ($a['secenekler'] ?? []), true)) {
                        $hatalar[] = "{$etiket}: geçerli bir seçenek değil";
                    }
                }
                break;
            case 'relation':
                if (!is_string($v)) {
                    $hatalar[] = "{$etiket}: geçersiz seçim";
                } elseif (($a['iliski']['dosya'] ?? '') === 'kategoriler' && !in_array($v, $b->kategoriKimlikleri(), true)) {
                    $hatalar[] = "{$etiket}: “{$v}” kategorisi tanımlı değil";
                }
                break;
            case 'image':
                if (!is_string($v)) {
                    $hatalar[] = "{$etiket}: geçersiz görsel";
                    return;
                }
                $yol = self::gorselAdresindenYol($v);
                if ($yol === null || !preg_match('~\.(jpg|jpeg|png|webp|gif|avif)$~i', $yol) || !$b->gorselVar($yol)) {
                    $hatalar[] = "{$etiket}: “{$v}” görseli bulunamadı; görseli panelden yeniden seçin";
                }
                break;
            case 'etiketler':
                if (!is_array($v) || !array_is_list($v)) {
                    $hatalar[] = "{$etiket}: liste olmalı";
                    return;
                }
                foreach ($v as $i => $x) {
                    if (!is_string($x) || trim($x) === '') {
                        $hatalar[] = "{$etiket} [" . ($i + 1) . "]: boş veya geçersiz";
                    } else {
                        self::metin($x, ['ad' => ''], $etiket, $hatalar);
                    }
                }
                break;
            case 'object':
                if (!is_array($v) || ($v !== [] && array_is_list($v))) {
                    $hatalar[] = "{$etiket}: geçersiz yapı";
                    return;
                }
                self::nesne($v, (array) ($a['alanlar'] ?? []), $etiket, $hatalar, $b);
                break;
            case 'list':
                self::liste($v, $a, $etiket, $hatalar, $b);
                break;
            default:
                $hatalar[] = "{$etiket}: desteklenmeyen alan türü";
        }
    }

    /**
     * @param mixed $v
     * @param array<string,mixed> $a
     * @param list<string> $hatalar
     */
    private static function liste($v, array $a, string $etiket, array &$hatalar, Baglam $b): void
    {
        if (!is_array($v) || !array_is_list($v)) {
            $hatalar[] = "{$etiket}: liste olmalı";
            return;
        }
        if (count($v) > 500) {
            $hatalar[] = "{$etiket}: çok fazla öğe";
            return;
        }
        if (isset($a['min']) && count($v) < $a['min']) {
            $hatalar[] = "{$etiket}: en az {$a['min']} öğe olmalı";
        }
        if (isset($a['max']) && count($v) > $a['max']) {
            $hatalar[] = "{$etiket}: en fazla {$a['max']} öğe olabilir";
        }
        foreach ($v as $i => $oge) {
            $e = $etiket . ' [' . ($i + 1) . ']';
            if (isset($a['turler'])) {
                $anahtar = (string) $a['tur_anahtari'];
                $tur = is_array($oge) ? ($oge[$anahtar] ?? null) : null;
                if (!is_string($tur) || !isset($a['turler'][$tur])) {
                    $hatalar[] = "{$e}: bilinmeyen blok türü";
                    continue;
                }
                self::nesne($oge, $a['turler'][$tur], $e, $hatalar, $b, $anahtar);
            } elseif (isset($a['alanlar'])) {
                if (!is_array($oge) || ($oge !== [] && array_is_list($oge))) {
                    $hatalar[] = "{$e}: geçersiz yapı";
                    continue;
                }
                self::nesne($oge, $a['alanlar'], $e, $hatalar, $b);
            } elseif (isset($a['alan'])) {
                self::alan($oge, true, $a['alan'], $e, $hatalar, $b);
            } else {
                // Alan tanımı olmayan liste: metin maddeleri
                if (!is_string($oge) || trim($oge) === '') {
                    $hatalar[] = "{$e}: boş madde; silin veya doldurun";
                } else {
                    self::metin($oge, ['ad' => ''], $e, $hatalar);
                }
            }
        }
    }

    /**
     * Ortak metin kuralları: uzunluk, kontrol karakteri, HTML etiketi, bağlantı güvenliği,
     * desen (pattern) ve biçim işaretleri.
     * @param array<string,mixed> $a
     * @param list<string> $hatalar
     */
    private static function metin(string $v, array $a, string $etiket, array &$hatalar): void
    {
        if (!mb_check_encoding($v, 'UTF-8')) {
            $hatalar[] = "{$etiket}: geçersiz karakter";
            return;
        }
        if (mb_strlen($v, 'UTF-8') > self::EN_BUYUK_METIN) {
            $hatalar[] = "{$etiket}: çok uzun";
        }
        if (preg_match('~[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]~', $v)) {
            $hatalar[] = "{$etiket}: geçersiz kontrol karakteri";
        }
        // Site HTML yorumlamaz; HTML etiketi, yorum veya betik içeriğe kabul edilmez.
        if (preg_match('~<\s*[A-Za-z!/?]~', $v)) {
            $hatalar[] = "{$etiket}: HTML etiketi kullanılamaz";
        }
        if (preg_match('~(?:\]\(|^)\s*(?:javascript|vbscript|data)\s*:~im', $v)) {
            $hatalar[] = "{$etiket}: güvenli olmayan bağlantı";
        }
        // [metin](adres) biçimindeki bağlantılar
        if (preg_match_all('~\]\(([^)\s]*)\)~', $v, $m)) {
            foreach ($m[1] as $adres) {
                if (!preg_match(self::GUVENLI_ADRES, $adres)) {
                    $hatalar[] = "{$etiket}: “{$adres}” güvenli bir bağlantı değil";
                }
            }
        }
        if (!empty($a['desen'])) {
            $desen = '~' . str_replace('~', '\~', (string) $a['desen'][0]) . '~u';
            if (@preg_match($desen, $v) !== 1) {
                $hatalar[] = "{$etiket}: " . $a['desen'][1];
            }
        }
        if (in_array($a['tur'] ?? '', ['bicimliMetin', 'vurguluBaslik', 'text', 'markdown'], true)) {
            $s = self::metinSorunu($v);
            if ($s) {
                $hatalar[] = "{$etiket}: {$s}";
            }
        }
    }
}

/**
 * Doğrulama bağlamı: deponun o anki hâli + aynı kayıtta eklenen dosyalar.
 */
final class Baglam
{
    /** @var array<string,array{0:string,1:int}> */
    private array $dosyalar;
    /** @var array<string,true> */
    private array $yeniGorseller = [];
    /** @var list<string>|null */
    private ?array $kategoriler = null;
    /** @var callable(string):?string */
    private $okuyucu;
    /** @var array<string,string> aynı kayıtta yazılacak içerik (yol → ham metin) */
    private array $bekleyen = [];

    /**
     * @param array<string,array{0:string,1:int}> $dosyalar
     * @param callable(string):?string $okuyucu
     */
    public function __construct(array $dosyalar, callable $okuyucu)
    {
        $this->dosyalar = $dosyalar;
        $this->okuyucu = $okuyucu;
    }

    public function gorselEkle(string $yol): void
    {
        $this->yeniGorseller[$yol] = true;
    }

    public function bekleyenEkle(string $yol, string $ham): void
    {
        $this->bekleyen[$yol] = $ham;
        if ($yol === 'content/ayarlar/kategoriler.json') {
            $this->kategoriler = null;
        }
    }

    public function gorselVar(string $yol): bool
    {
        return isset($this->yeniGorseller[$yol]) || isset($this->dosyalar[$yol]);
    }

    /** @return list<string> */
    public function kategoriKimlikleri(): array
    {
        if ($this->kategoriler === null) {
            $yol = 'content/ayarlar/kategoriler.json';
            $ham = $this->bekleyen[$yol] ?? ($this->okuyucu)($yol);
            $v = json_decode((string) $ham, true);
            $this->kategoriler = [];
            foreach ((array) ($v['kategoriler'] ?? []) as $k) {
                if (is_array($k) && isset($k['id']) && is_string($k['id'])) {
                    $this->kategoriler[] = $k['id'];
                }
            }
        }
        return $this->kategoriler;
    }
}
