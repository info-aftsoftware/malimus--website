<?php
/**
 * İçerik deposu servisi: tanımlı içerik işlemleri (oku, listele, kaydet, sil, görsel yükle).
 *
 * Bu sınıf panelden (Decap) bağımsızdır; ileride eklenecek görsel düzenleyici (ör. Puck)
 * de aynı işlemleri kullanabilir. Her yazma işlemi:
 *   1. yol izin listesinden geçer (Kurallar),
 *   2. şemaya ve çapraz kurallara göre doğrulanır,
 *   3. çakışma denetiminden geçer: istemci, düzenlemeye başladığı sürümü ("taban", dosyanın
 *      git sha'sı) gönderir; depodaki güncel sürüm farklıysa kayıt YAPILMAZ (409) —
 *      başkasının daha yeni değişikliği ezilmez (HTTP If-Match mantığı),
 *   4. tüm dosyalar TEK commit ile yazılır (Git Data API: blob → tree → commit → ref).
 *      Dal zorlanmadan (force=false) ilerletilir.
 */
declare(strict_types=1);

if (!defined('ARGE_API')) {
    http_response_code(404);
    exit;
}

final class Depo
{
    private GitHubIstemcisi $gh;
    private ?string $bas = null;
    /** @var array<string,array{0:string,1:int}>|null */
    private ?array $dosyalarBellek = null;

    public function __construct(GitHubIstemcisi $gh)
    {
        $this->gh = $gh;
    }

    /* ── Okuma ───────────────────────────────────────────────────────── */

    private function bas(): string
    {
        return $this->bas ??= $this->gh->dalBasi();
    }

    /** @return array<string,array{0:string,1:int}> */
    public function dosyalar(): array
    {
        return $this->dosyalarBellek ??= $this->gh->dosyalar($this->gh->commitAgaci($this->bas()));
    }

    public function sha(string $yol): ?string
    {
        return $this->dosyalar()[$yol][0] ?? null;
    }

    public function oku(string $yol): ?string
    {
        $sha = $this->sha($yol);
        return $sha === null ? null : $this->gh->blob($sha);
    }

    /** @return list<array{yol:string,metin:string,sha:string}> */
    public function klasorIcerikleri(string $klasor): array
    {
        $liste = [];
        foreach ($this->dosyalar() as $yol => [$sha]) {
            if (strpos($yol, $klasor . '/') !== 0 || strpos(substr($yol, strlen($klasor) + 1), '/') !== false) {
                continue;
            }
            try {
                Kurallar::icerikYolu($yol);
            } catch (ApiHatasi $e) {
                continue; // tanımsız dosyalar listelenmez
            }
            $liste[] = ['yol' => $yol, 'metin' => $this->gh->blob($sha), 'sha' => $sha];
        }
        return $liste;
    }

    /** @return list<array{yol:string,sha:string,boyut:int}> */
    public function gorseller(string $klasor): array
    {
        $liste = [];
        foreach ($this->dosyalar() as $yol => [$sha, $boyut]) {
            if (strpos($yol, $klasor . '/') !== 0 || strpos(substr($yol, strlen($klasor) + 1), '/') !== false) {
                continue;
            }
            try {
                Kurallar::okunurGorselYolu($yol);
            } catch (ApiHatasi $e) {
                continue; // .htaccess, sistem dosyaları vb. gösterilmez
            }
            $liste[] = ['yol' => $yol, 'sha' => $sha, 'boyut' => $boyut];
        }
        return $liste;
    }

    /**
     * Kütüphanede salt okunur gösterilecek mevcut site görselleri (yalnızca açık izin listesi;
     * depoda bulunan ve geçerli görsel olanlar).
     * @return list<array{yol:string,sha:string,boyut:int}>
     */
    public function saltOkunurGorseller(): array
    {
        $dosyalar = $this->dosyalar();
        $liste = [];
        foreach (Kurallar::SALT_OKUNUR_GORSELLER as $yol) {
            if (isset($dosyalar[$yol])) {
                $liste[] = ['yol' => $yol, 'sha' => $dosyalar[$yol][0], 'boyut' => $dosyalar[$yol][1]];
            }
        }
        return $liste;
    }

    public function gorselOku(string $yol): ?string
    {
        return $this->oku($yol);
    }

    /* ── Yazma ───────────────────────────────────────────────────────── */

    /**
     * Tek commit ile içerik + görsel değişikliği.
     *
     * @param list<array{yol:string,ham:string,yeni:bool,taban:?string,eskiYol?:string}> $icerikler
     * @param list<array{yol:string,bayt:string}> $gorseller
     * @param list<string> $silinecekler
     * @param array<string,mixed> $kullanici
     * @return array{commit:string,surumler:array<string,string>}
     */
    public function kaydet(array $icerikler, array $gorseller, array $silinecekler, string $mesaj, array $kullanici, ?string $koleksiyon = null): array
    {
        if (!$icerikler && !$gorseller && !$silinecekler) {
            throw new ApiHatasi('Kaydedilecek değişiklik yok.', 400, 'bos');
        }
        if (count($icerikler) > 5 || count($gorseller) > 10 || count($silinecekler) > 20) {
            throw new ApiHatasi('Tek seferde çok fazla dosya değiştirilemez.', 400, 'cok_fazla');
        }
        $dosyalar = $this->dosyalar();
        $baglam = new Baglam($dosyalar, fn (string $y) => $this->oku($y));
        $yazilacak = [];   // yol → bayt
        $kontrol = [];     // yol → beklenen mevcut sha ('-' = olmamalı)

        foreach ($gorseller as $g) {
            $yol = Kurallar::medyaYolu($g['yol']);
            Kurallar::gorselDenetle($yol, $g['bayt']);
            $mevcut = $dosyalar[$yol][0] ?? null;
            if ($mevcut !== null) {
                if ($mevcut === self::gitSha($g['bayt'])) {
                    continue; // aynı görsel zaten var
                }
                throw new ApiHatasi('“' . basename($yol) . '” adında başka bir görsel zaten var. Dosyanın adını değiştirip yeniden yükleyin.', 409, 'cakisma');
            }
            $kontrol[$yol] = '-';
            $yazilacak[$yol] = $g['bayt'];
            $baglam->gorselEkle($yol);
        }

        $cozulen = [];
        foreach ($icerikler as $i) {
            $bilgi = Kurallar::icerikYolu($i['yol']);
            if ($koleksiyon !== null && ($bilgi['sema']['koleksiyon'] ?? null) !== $koleksiyon) {
                Api::gunluk('guvenlik', 'Yanlış dosyaya kayıt denemesi', ['yol' => $i['yol'], 'koleksiyon' => $koleksiyon]);
                throw new ApiHatasi('Kayıt durduruldu: içerik, açık olan bölümden farklı bir dosyaya yazılmak istendi. Sayfayı yenileyip tekrar deneyin.', 409, 'yanlis_dosya');
            }
            $yol = $i['yol'];
            $mevcut = $dosyalar[$yol][0] ?? null;
            if ($i['yeni']) {
                if ($bilgi['tur'] !== 'klasor' || empty($bilgi['sema']['olusturma'])) {
                    throw new ApiHatasi('Bu bölümde yeni kayıt oluşturulamaz.', 403, 'yetki');
                }
                if ($mevcut !== null) {
                    throw new ApiHatasi('Bu adla (“' . basename($yol, '.json') . '”) bir kayıt zaten var. Başlığı veya kısa adı değiştirin.', 409, 'cakisma');
                }
                $kontrol[$yol] = '-';
            } else {
                $acilan = $i['taban'] ?? null;
                if (!is_string($acilan) || !preg_match('/^[0-9a-f]{40}$/', $acilan)) {
                    throw new ApiHatasi('İçeriğin hangi sürümü üzerinde çalışıldığı bilinmiyor. Sayfayı yenileyip içeriği yeniden açın.', 409, 'cakisma');
                }
                if ($acilan !== ($mevcut ?? '-')) {
                    throw new ApiHatasi(
                        'Kaydedilmedi: bu içerik siz düzenlerken başka bir yerden (başka bir sekme veya kişi) değiştirildi. '
                        . 'Değişikliklerinizi kaybetmemek için metninizi kopyalayın, sayfayı yenileyip güncel hâlin üzerine yeniden uygulayın.',
                        409,
                        'cakisma'
                    );
                }
                $kontrol[$yol] = $acilan;
            }
            if (isset($i['eskiYol']) && $i['eskiYol'] !== $yol) {
                throw new ApiHatasi('Kayıt adı değiştirilemez. Yeni bir kayıt oluşturun.', 400, 'yeniden_adlandirma');
            }
            $veri = Kurallar::icerikDogrula($yol, $i['ham'], $bilgi['sema'], $baglam);
            $baglam->bekleyenEkle($yol, $i['ham']);
            $cozulen[$yol] = $veri;
            // Doğrulanan metin olduğu gibi yazılır (panelin biçimi korunur; gereksiz fark oluşmaz).
            $yazilacak[$yol] = $i['ham'];
        }

        $silinecekKume = [];
        foreach ($silinecekler as $yol) {
            if (isset($yazilacak[$yol]) || isset($silinecekKume[$yol])) {
                throw new ApiHatasi('Aynı dosya aynı anda hem yazılıp hem silinemez.', 400, 'gecersiz');
            }
            if (Kurallar::temelGorselMi($yol)) {
                throw new ApiHatasi(Kurallar::temelGorselMesaji((string) $yol), 403, 'korumali');
            }
            if (is_string($yol) && strpos($yol, 'public/') === 0) {
                try {
                    Kurallar::medyaYolu($yol); // sistem dosyaları ve uploads dışı yollar silinemez
                } catch (ApiHatasi $e) {
                    throw new ApiHatasi('Bu dosya panelden silinemez.', 403, 'yol');
                }
            } else {
                $bilgi = Kurallar::icerikYolu($yol);
                if ($bilgi['tur'] !== 'klasor' || empty($bilgi['sema']['silme'])) {
                    throw new ApiHatasi('Bu içerik silinemez.', 403, 'yetki');
                }
            }
            $mevcut = $dosyalar[$yol][0] ?? null;
            if ($mevcut === null) {
                throw new ApiHatasi('Silinmek istenen dosya bulunamadı; başka bir yerden silinmiş olabilir. Sayfayı yenileyin.', 409, 'cakisma');
            }
            $kontrol[$yol] = $mevcut;
            $silinecekKume[$yol] = true;
        }

        $this->caprazKurallar($cozulen, array_keys($silinecekKume), $dosyalar);

        $commit = $this->commitle($yazilacak, array_keys($silinecekKume), $kontrol, $mesaj, $kullanici);
        $surumler = [];
        foreach ($yazilacak as $yol => $bayt) {
            $surumler[$yol] = self::gitSha($bayt);
        }
        return ['commit' => $commit, 'surumler' => $surumler];
    }

    /**
     * Birden çok dosyaya bağlı kurallar (scripts/icerik-dogrula.mjs ile aynı).
     * @param array<string,array<string,mixed>> $yeni yol → veri
     * @param list<string> $silinen
     * @param array<string,array{0:string,1:int}> $dosyalar
     */
    private function caprazKurallar(array $yeni, array $silinen, array $dosyalar): void
    {
        $oku = function (string $yol) use ($yeni) {
            if (isset($yeni[$yol])) {
                return $yeni[$yol];
            }
            $ham = $this->oku($yol);
            return $ham === null ? null : json_decode($ham, true);
        };
        $silinenKume = array_flip($silinen);

        // Kategoriler: kimlik/ad tekil; kullanımdaki kategori kaldırılamaz.
        $kYol = 'content/ayarlar/kategoriler.json';
        $makaleler = [];
        foreach (array_keys($dosyalar + $yeni) as $yol) {
            if (preg_match('~^content/makaleler/[a-z0-9-]+\.json$~', $yol) && !isset($silinenKume[$yol])) {
                $makaleler[$yol] = $oku($yol);
            }
        }
        if (isset($yeni[$kYol])) {
            $kimlikler = [];
            $adlar = [];
            foreach ((array) ($yeni[$kYol]['kategoriler'] ?? []) as $k) {
                $id = (string) ($k['id'] ?? '');
                $ad = mb_strtolower(trim((string) ($k['ad'] ?? $k['baslik'] ?? '')), 'UTF-8');
                if (isset($kimlikler[$id])) {
                    throw new ApiHatasi("Kaydedilmedi: “{$id}” kategori kimliği birden fazla kez kullanılmış.", 422, 'dogrulama');
                }
                if ($ad !== '' && isset($adlar[$ad])) {
                    throw new ApiHatasi('Kaydedilmedi: aynı adda iki kategori var.', 422, 'dogrulama');
                }
                $kimlikler[$id] = true;
                $adlar[$ad] = true;
            }
            $kullanilan = [];
            foreach ($makaleler as $m) {
                $kat = is_array($m) ? (string) ($m['kategori'] ?? '') : '';
                if ($kat !== '' && !isset($kimlikler[$kat])) {
                    $kullanilan[$kat][] = (string) ($m['baslik'] ?? '');
                }
            }
            if ($kullanilan) {
                $id = array_key_first($kullanilan);
                $ornek = implode(', ', array_map(fn ($b) => "“{$b}”", array_slice($kullanilan[$id], 0, 3)));
                throw new ApiHatasi("Kaydedilmedi: “{$id}” kategorisi şu makalelerde kullanılıyor: {$ornek}. Önce bu makalelerin kategorisini değiştirin.", 422, 'kategori_kullanimda');
            }
        }

        // Ekip: ana sayfada en fazla 2 kişi.
        $eYol = 'content/sayfalar/ekip.json';
        if (isset($yeni[$eYol])) {
            $sayi = 0;
            foreach ((array) ($yeni[$eYol]['uyeler'] ?? $yeni[$eYol]['ekip'] ?? []) as $u) {
                if (is_array($u) && ($u['anaSayfadaGoster'] ?? false) === true) {
                    $sayi++;
                }
            }
            if ($sayi > 2) {
                throw new ApiHatasi('Kaydedilmedi: ana sayfada en fazla 2 ekip üyesi gösterilebilir.', 422, 'dogrulama');
            }
        }

        // Makale "slug" alanı tekil olmalı.
        $sluglar = [];
        foreach ($makaleler as $yol => $m) {
            $s = is_array($m) ? trim((string) ($m['slug'] ?? '')) : '';
            if ($s === '') {
                $s = basename($yol, '.json');
            }
            if (isset($sluglar[$s]) && (isset($yeni[$yol]) || isset($yeni[$sluglar[$s]]))) {
                throw new ApiHatasi("Kaydedilmedi: “{$s}” adresi başka bir makalede kullanılıyor.", 422, 'dogrulama');
            }
            $sluglar[$s] = $yol;
        }

        // Kullanımdaki görsel silinemez (silinmeyen tüm içeriklerde aranır).
        $gorselSilinen = array_filter($silinen, fn ($y) => strpos($y, 'public/') === 0);
        if ($gorselSilinen) {
            $metinler = [];
            foreach (array_keys($dosyalar + $yeni) as $yol) {
                if (strpos($yol, 'content/') === 0 && !isset($silinenKume[$yol]) && substr($yol, -5) === '.json') {
                    $metinler[$yol] = isset($yeni[$yol]) ? json_encode($yeni[$yol], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE) : (string) $this->oku($yol);
                }
            }
            foreach ($gorselSilinen as $g) {
                $adres = substr($g, strlen('public'));
                foreach ($metinler as $yol => $metin) {
                    if (strpos($metin, '"' . $adres . '"') !== false) {
                        $v = json_decode($metin, true);
                        $ad = is_array($v) ? (string) ($v['baslik'] ?? $v['sayfaBasligi'] ?? basename($yol, '.json')) : basename($yol, '.json');
                        throw new ApiHatasi('“' . basename($g) . "” görseli “{$ad}” içinde kullanılıyor; silinemez. Önce o içerikten kaldırın.", 409, 'gorsel_kullanimda');
                    }
                }
            }
        }
    }

    /** Git'in blob sha'sı (değişiklik yoksa yazma atlanır, kayıt sonrası sürüm notu için). */
    public static function gitSha(string $bayt): string
    {
        return sha1('blob ' . strlen($bayt) . "\0" . $bayt);
    }

    /**
     * @param array<string,string> $yazilacak
     * @param list<string> $silinecek
     * @param array<string,string> $kontrol yol → beklenen sha ('-' = olmamalı)
     * @param array<string,mixed> $kullanici
     */
    private function commitle(array $yazilacak, array $silinecek, array $kontrol, string $mesaj, array $kullanici): string
    {
        $blobs = [];
        foreach ($yazilacak as $yol => $bayt) {
            $blobs[$yol] = $this->gh->blobOlustur($bayt);
        }
        $girdiler = [];
        foreach ($blobs as $yol => $sha) {
            $girdiler[] = ['path' => $yol, 'mode' => '100644', 'type' => 'blob', 'sha' => $sha];
        }
        foreach ($silinecek as $yol) {
            $girdiler[] = ['path' => $yol, 'mode' => '100644', 'type' => 'blob', 'sha' => null];
        }
        $mesaj = self::commitMesaji($mesaj, $kullanici);
        $yazar = ['name' => 'Panel: ' . self::temiz((string) ($kullanici['ad'] ?? 'Kullanıcı'), 60), 'email' => 'panel@users.noreply.github.com'];

        for ($deneme = 0; $deneme < 3; $deneme++) {
            if ($deneme > 0) {
                // Dal bu arada ilerlemiş: yalnızca bizim dosyalarımız değişmediyse yeniden denenir.
                $this->bas = null;
                $this->dosyalarBellek = null;
                $guncel = $this->dosyalar();
                foreach ($kontrol as $yol => $beklenen) {
                    if (($guncel[$yol][0] ?? '-') !== $beklenen) {
                        throw new ApiHatasi(
                            'Kaydedilmedi: aynı içerik az önce başka bir yerden değiştirildi. Sayfayı yenileyip güncel hâlin üzerine tekrar deneyin.',
                            409,
                            'cakisma'
                        );
                    }
                }
            }
            $bas = $this->bas();
            $agac = $this->gh->agacOlustur($this->gh->commitAgaci($bas), $girdiler);
            $commit = $this->gh->commitOlustur($mesaj, $agac, $bas, $yazar);
            if ($this->gh->dalIlerlet($commit)) {
                $this->bas = $commit;
                $this->dosyalarBellek = null;
                Api::gunluk('kayit', 'Commit oluşturuldu', [
                    'kullanici' => $kullanici['id'] ?? '?',
                    'commit' => $commit,
                    'yazilan' => array_keys($yazilacak),
                    'silinen' => $silinecek,
                ]);
                $_SESSION['son_commit'] = $commit;
                return $commit;
            }
        }
        throw new ApiHatasi('Kaydedilemedi: depo şu anda yoğun. Lütfen birkaç saniye sonra tekrar deneyin.', 409, 'cakisma');
    }

    private static function temiz(string $s, int $uzunluk): string
    {
        $s = preg_replace('/[\x00-\x1f\x7f]+/', ' ', $s) ?? '';
        return mb_substr(trim($s), 0, $uzunluk, 'UTF-8');
    }

    /** @param array<string,mixed> $kullanici */
    private static function commitMesaji(string $mesaj, array $kullanici): string
    {
        $mesaj = self::temiz($mesaj, 120);
        if ($mesaj === '') {
            $mesaj = 'İçerik güncellendi';
        }
        // Commit mesajında CI'ı atlatan ifadeler kabul edilmez (yayın her zaman doğrulanır).
        $mesaj = preg_replace('/\[(skip|no)[ -]?(ci|actions)\]|\[(ci|actions)[ -]?skip\]|skip-checks\s*:/i', '', $mesaj) ?? $mesaj;
        return $mesaj . "\n\nPanel kullanıcısı: " . self::temiz((string) ($kullanici['id'] ?? '?'), 40);
    }

    /* ── Yayın durumu ───────────────────────────────────────────────── */

    /**
     * Kaydın GERÇEK yayın durumu. "Canlıda" kararı GitHub'dan değil SUNUCUDAN verilir:
     * public_html/.yayin-surumu (yayın betiğinin en son yazdığı işaret) bu kaydı içeriyorsa canlıdadır.
     * Henüz canlıda değilse: derleme (GitHub Actions) + sunucunun yayın kaydı (cms-api-veri/yayin/durum.json).
     *   derleniyor → yayinlaniyor (derleme bitti, sunucu çekiyor) → canlida
     *   basarisiz (derleme/doğrulama; canlı site değişmedi) | yukleme_basarisiz (sunucu reddetti)
     * @return array<string,mixed>
     */
    public function yayinDurumu(?string $commit, bool $ilerle = true): array
    {
        if ($commit === null || !preg_match('/^[0-9a-f]{40}$/', $commit)) {
            return ['durum' => 'yok'];
        }
        $canli = self::canliSurum();
        $yanit = ['commit' => substr($commit, 0, 7), 'canli' => $canli === null ? null : substr($canli, 0, 7)];
        if ($canli !== null && ($canli === $commit || $this->gh->iceriyor($commit, $canli) === true)) {
            return $yanit + ['durum' => 'canlida', 'dahaYeniKayitla' => $canli !== $commit];
        }
        $c = $this->gh->calismalar($commit)[0] ?? null; // en yeni çalışma önce gelir
        if ($c === null) {
            $durum = 'bekliyor';
        } elseif ($c['durum'] !== 'completed') {
            $durum = 'derleniyor';
        } elseif ($c['sonuc'] === 'success') {
            $kayit = self::sunucuKaydi($c['kimlik'] . '-' . $c['deneme']);
            $durum = match ($kayit) {
                'hata' => 'yukleme_basarisiz',
                'atlandi' => 'atlandi',
                default => 'yayinlaniyor',
            };
        } elseif ($c['sonuc'] === 'cancelled' || $c['sonuc'] === 'skipped') {
            $durum = 'atlandi'; // bekleyen derleme, daha yeni bir kayıtla değiştirildi
        } else {
            $durum = 'basarisiz';
        }
        $bas = $this->bas();
        if ($durum === 'atlandi' && $ilerle && $bas !== $commit) {
            // Yeni kayıt bu değişikliği de içerir; durum o kaydın yayınından izlenir.
            $yeni = $this->yayinDurumu($bas, false);
            $yeni['dahaYeniKayitla'] = true;
            return $yeni;
        }
        return $yanit + ['durum' => $durum === 'atlandi' ? 'yayinlaniyor' : $durum];
    }

    /** Canlı sitedeki sürüm (yayın betiğinin en son yazdığı işaret: public_html/.yayin-surumu). */
    private static function canliSurum(): ?string
    {
        $s = trim((string) @file_get_contents(dirname(__DIR__, 2) . '/.yayin-surumu'));
        return preg_match('/^[0-9a-f]{40}$/', $s) ? $s : null;
    }

    /** Sunucu yayın betiğinin bu çalışma denemesi için kaydı: canlida | hata | atlandi | null (işlenmedi). */
    private static function sunucuKaydi(string $anahtar): ?string
    {
        $d = @json_decode((string) @file_get_contents(Api::ayar()['veri_klasoru'] . '/yayin/durum.json'), true);
        $k = is_array($d) ? ($d['islenen'][$anahtar] ?? null) : null;
        $s = is_array($k) ? ($k['sonuc'] ?? null) : $k;
        return is_string($s) ? $s : null;
    }

}
