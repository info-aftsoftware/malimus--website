<?php
/**
 * Decap CMS "proxy" arka uç protokolü → Depo işlemleri.
 *
 * Decap'in proxy arka ucu her işlemi {action, params} gövdesiyle tek adrese POST eder.
 * Burada YALNIZCA aşağıdaki işlemler desteklenir; diğer her şey reddedilir. İstemcinin
 * gönderdiği "branch" değeri yok sayılır (dal sunucu ayarından gelir).
 */
declare(strict_types=1);

if (!defined('ARGE_API')) {
    http_response_code(404);
    exit;
}

final class DecapAdaptor
{
    private const OKUMA = ['entriesByFolder', 'entriesByFiles', 'getEntry', 'getMedia', 'getMediaFile', 'getDeployPreview', 'info'];
    private const YAZMA = ['persistEntry', 'persistMedia', 'deleteFiles', 'deleteFile'];

    private Depo $depo;

    public function __construct(Depo $depo)
    {
        $this->depo = $depo;
    }

    public static function okumaMi(string $islem): bool
    {
        return in_array($islem, self::OKUMA, true);
    }

    public static function yazmaMi(string $islem): bool
    {
        return in_array($islem, self::YAZMA, true);
    }

    /**
     * @param array<string,mixed> $p
     * @param array<string,mixed> $kullanici
     * @return mixed
     */
    public function isle(string $islem, array $p, array $kullanici)
    {
        switch ($islem) {
            case 'info':
                return ['repo' => 'icerik', 'publish_modes' => ['simple'], 'type' => 'arge_api'];

            case 'getDeployPreview':
                return null;

            case 'entriesByFolder':
                $klasor = (string) ($p['folder'] ?? '');
                if (!in_array($klasor, ['content/makaleler', 'content/sayfalar', 'content/ayarlar'], true)) {
                    throw new ApiHatasi('Bu klasöre erişim izni yok.', 403, 'yol');
                }
                return array_map(
                    fn ($k) => ['data' => $k['metin'], 'file' => ['path' => $k['yol'], 'id' => $k['sha']]],
                    $this->depo->klasorIcerikleri($klasor)
                );

            case 'entriesByFiles':
                $sonuc = [];
                foreach (array_slice((array) ($p['files'] ?? []), 0, 50) as $f) {
                    $yol = is_array($f) ? ($f['path'] ?? null) : null;
                    Kurallar::icerikYolu($yol);
                    $sha = $this->depo->sha((string) $yol);
                    if ($sha === null) {
                        continue;
                    }
                    $sonuc[] = [
                        'data' => (string) $this->depo->oku((string) $yol),
                        'file' => ['path' => $yol, 'label' => is_string($f['label'] ?? null) ? $f['label'] : null, 'id' => $sha],
                    ];
                }
                return $sonuc;

            case 'getEntry':
                $yol = $p['path'] ?? null;
                Kurallar::icerikYolu($yol);
                $sha = $this->depo->sha((string) $yol);
                if ($sha === null) {
                    throw new ApiHatasi('İçerik bulunamadı.', 404, 'yok');
                }
                // file.id = dosyanın git sha'sı; panel bunu kaydederken "taban" olarak geri gönderir.
                return ['data' => (string) $this->depo->oku((string) $yol), 'file' => ['path' => $yol, 'id' => $sha]];

            case 'getMedia':
                $klasor = trim((string) ($p['mediaFolder'] ?? ''), '/');
                if ($klasor !== Kurallar::MEDYA_KLASORU) {
                    throw new ApiHatasi('Bu klasöre erişim izni yok.', 403, 'yol');
                }
                $liste = [];
                $toplam = 0;
                foreach ($this->depo->gorseller($klasor) as $g) {
                    $bayt = (string) $this->depo->gorselOku($g['yol']);
                    $toplam += strlen($bayt);
                    if ($toplam > 60 * 1024 * 1024) {
                        break; // yanıt boyutu sınırı
                    }
                    $liste[] = self::medya($g['yol'], $bayt, $g['sha']);
                }
                // Mevcut logo/ekip görselleri: salt okunur, sitedeki adresleriyle ("/logo.png").
                // Decap mutlak yolu alana olduğu gibi yazar; görselin yolu ve adresi değişmez.
                foreach ($this->depo->saltOkunurGorseller() as $g) {
                    $bayt = (string) $this->depo->gorselOku($g['yol']);
                    try {
                        Kurallar::gorselDenetle($g['yol'], $bayt);
                    } catch (ApiHatasi $e) {
                        continue;
                    }
                    $toplam += strlen($bayt);
                    if ($toplam > 60 * 1024 * 1024) {
                        break;
                    }
                    $liste[] = self::medya('/' . substr($g['yol'], strlen('public/')), $bayt, $g['sha']);
                }
                return $liste;

            case 'getMediaFile':
                $yol = Kurallar::okunurGorselYolu($p['path'] ?? null);
                $bayt = $this->depo->gorselOku($yol);
                if ($bayt === null) {
                    throw new ApiHatasi('Görsel bulunamadı.', 404, 'yok');
                }
                return self::medya($yol, $bayt, Depo::gitSha($bayt));

            case 'persistMedia':
                $v = self::varlik($p['asset'] ?? null);
                $this->depo->kaydet([], [$v], [], 'Görsel yüklendi: ' . basename($v['yol']), $kullanici);
                return self::medya($v['yol'], $v['bayt'], Depo::gitSha($v['bayt']));

            case 'persistEntry':
                $dosyalar = (array) ($p['dataFiles'] ?? []);
                if (count($dosyalar) !== 1 || !is_array($dosyalar[0] ?? null)) {
                    throw new ApiHatasi('Geçersiz kayıt isteği.', 400, 'gecersiz');
                }
                $d = $dosyalar[0];
                $secenek = is_array($p['options'] ?? null) ? $p['options'] : [];
                $yol = (string) ($d['path'] ?? '');
                $yeniYol = isset($d['newPath']) && is_string($d['newPath']) && $d['newPath'] !== '' ? $d['newPath'] : null;
                if (!is_string($d['raw'] ?? null)) {
                    throw new ApiHatasi('Geçersiz kayıt isteği.', 400, 'gecersiz');
                }
                $gorseller = [];
                foreach (array_slice((array) ($p['assets'] ?? []), 0, 11) as $a) {
                    $gorseller[] = self::varlik($a);
                }
                // Panel (panel.js) düzenlemenin başladığı sürümü gönderir: { yol: sha }
                $tabanlar = is_array($p['tabanSurumler'] ?? null) ? $p['tabanSurumler'] : [];
                $taban = $tabanlar[$yol] ?? null;
                $icerik = [
                    'yol' => $yeniYol ?? $yol,
                    'ham' => $d['raw'],
                    'yeni' => !empty($secenek['newEntry']),
                    'taban' => is_string($taban) ? $taban : null,
                ];
                if ($yeniYol !== null) {
                    $icerik['eskiYol'] = $yol;
                }
                $koleksiyon = is_string($secenek['collectionName'] ?? null) ? $secenek['collectionName'] : null;
                $sonuc = $this->depo->kaydet([$icerik], $gorseller, [], (string) ($secenek['commitMessage'] ?? ''), $kullanici, $koleksiyon);
                return ['tamam' => true, 'commit' => substr($sonuc['commit'], 0, 7), 'surumler' => $sonuc['surumler']];

            case 'deleteFile':
            case 'deleteFiles':
                $yollar = $islem === 'deleteFile' ? [$p['path'] ?? null] : (array) ($p['paths'] ?? []);
                $mesaj = $p['options']['commitMessage'] ?? ($p['options'] ?? '');
                $sonuc = $this->depo->kaydet([], [], array_values($yollar), is_string($mesaj) ? $mesaj : 'Silindi', $kullanici);
                return ['tamam' => true, 'commit' => substr($sonuc['commit'], 0, 7)];
        }
        throw new ApiHatasi('Bu işlem desteklenmiyor.', 400, 'islem');
    }

    /** @return array{yol:string,bayt:string} */
    private static function varlik(mixed $a): array
    {
        if (!is_array($a) || ($a['encoding'] ?? '') !== 'base64' || !is_string($a['content'] ?? null)) {
            throw new ApiHatasi('Geçersiz görsel isteği.', 400, 'gecersiz');
        }
        $yol = Kurallar::medyaYolu($a['path'] ?? null);
        if (strlen($a['content']) > (int) ceil(Kurallar::EN_BUYUK_GORSEL * 4 / 3) + 8) {
            throw new ApiHatasi('“' . basename($yol) . '” çok büyük (en fazla 5 MB).', 413, 'gorsel');
        }
        $bayt = base64_decode($a['content'], true);
        if ($bayt === false) {
            throw new ApiHatasi('Görsel okunamadı.', 400, 'gecersiz');
        }
        return ['yol' => $yol, 'bayt' => $bayt];
    }

    /** @return array<string,string> */
    private static function medya(string $yol, string $bayt, string $id): array
    {
        return ['id' => $id, 'content' => base64_encode($bayt), 'encoding' => 'base64', 'path' => $yol, 'name' => basename($yol)];
    }
}
