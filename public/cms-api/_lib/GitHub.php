<?php
/**
 * GitHub App istemcisi (yalnızca sunucu tarafında).
 *
 * - Özel anahtar public_html dışındadır; JWT (RS256) ile kısa süreli kurulum anahtarı
 *   (installation access token) alınır. Anahtar yalnızca bu depoya ve yalnızca
 *   contents:write + actions:read izniyle istenir; veri klasöründe (0600) önbelleklenir.
 * - Anahtar hiçbir koşulda yanıtta, hata mesajında veya günlükte yer almaz.
 * - Depo sahibi, depo adı ve dal YALNIZCA sunucu ayarından gelir; istemcinin isteğiyle
 *   seçilemez. Bu sınıf genel amaçlı bir vekil değildir: yalnızca aşağıdaki sabit
 *   uç noktalar çağrılır.
 */
declare(strict_types=1);

if (!defined('ARGE_API')) {
    http_response_code(404);
    exit;
}

final class GitHubIstemcisi
{
    private string $api;
    private string $sahip;
    private string $depo;
    private string $dal;
    /** @var array<string,mixed> */
    private array $ayar;

    public function __construct()
    {
        $a = Api::ayar()['github'];
        $this->ayar = $a;
        $this->api = rtrim((string) ($a['api'] ?? 'https://api.github.com'), '/');
        $this->sahip = (string) $a['sahip'];
        $this->depo = (string) $a['depo'];
        $this->dal = (string) ($a['dal'] ?? 'main');
        foreach ([$this->sahip, $this->depo] as $ad) {
            if (!preg_match('/^[A-Za-z0-9_.-]{1,100}$/', $ad)) {
                throw new ApiHatasi('GitHub depo ayarı geçersiz. Geliştiriciye bildirin.', 503, 'yapilandirma');
            }
        }
        if (!preg_match('#^[A-Za-z0-9._/-]{1,100}$#', $this->dal)) {
            throw new ApiHatasi('GitHub dal ayarı geçersiz. Geliştiriciye bildirin.', 503, 'yapilandirma');
        }
        // Üretimde yalnızca https://api.github.com. Yerel benzetim sunucusu yalnızca geri döngü adresinde.
        if ($this->api !== 'https://api.github.com' && !preg_match('#^http://127\.0\.0\.1:\d+$#', $this->api)) {
            throw new ApiHatasi('GitHub API adresi geçersiz. Geliştiriciye bildirin.', 503, 'yapilandirma');
        }
    }

    public function dal(): string
    {
        return $this->dal;
    }

    private static function b64url(string $s): string
    {
        return rtrim(strtr(base64_encode($s), '+/', '-_'), '=');
    }

    private function jwt(): string
    {
        $dosya = (string) ($this->ayar['ozel_anahtar_dosyasi'] ?? '');
        $pem = is_file($dosya) ? (string) file_get_contents($dosya) : '';
        $anahtar = $pem !== '' ? openssl_pkey_get_private($pem) : false;
        if ($anahtar === false) {
            Api::gunluk('hata', 'GitHub App özel anahtarı okunamadı');
            throw new ApiHatasi('GitHub bağlantısı yapılandırılmamış. Geliştiriciye bildirin.', 503, 'yapilandirma');
        }
        $simdi = time();
        $baslik = self::b64url((string) json_encode(['alg' => 'RS256', 'typ' => 'JWT']));
        $govde = self::b64url((string) json_encode(['iat' => $simdi - 60, 'exp' => $simdi + 540, 'iss' => (string) $this->ayar['app_id']]));
        $imza = '';
        if (!openssl_sign($baslik . '.' . $govde, $imza, $anahtar, OPENSSL_ALGO_SHA256)) {
            throw new ApiHatasi('GitHub bağlantısı kurulamadı. Geliştiriciye bildirin.', 503, 'yapilandirma');
        }
        return $baslik . '.' . $govde . '.' . self::b64url($imza);
    }

    /** Kısa süreli kurulum anahtarı (önbellekte en az 5 dakikası kalmışsa yeniden kullanılır). */
    private function anahtar(): string
    {
        $dosya = Api::klasor('onbellek') . '/github-anahtar.json';
        $v = @json_decode((string) @file_get_contents($dosya), true);
        if (is_array($v) && isset($v['token'], $v['bitis']) && (int) $v['bitis'] - 300 > time()) {
            return (string) $v['token'];
        }
        $kurulum = (string) $this->ayar['kurulum_id'];
        if (!preg_match('/^\d{1,20}$/', $kurulum)) {
            throw new ApiHatasi('GitHub kurulum ayarı geçersiz. Geliştiriciye bildirin.', 503, 'yapilandirma');
        }
        $y = $this->ham('POST', "/app/installations/{$kurulum}/access_tokens", [
            'repositories' => [$this->depo],
            'permissions' => ['contents' => 'write', 'actions' => 'read'],
        ], 'Bearer ' . $this->jwt());
        if ($y['durum'] !== 201 || empty($y['veri']['token'])) {
            Api::gunluk('hata', 'GitHub kurulum anahtarı alınamadı', ['durum' => $y['durum']]);
            throw new ApiHatasi('GitHub bağlantısı kurulamadı. Lütfen biraz sonra tekrar deneyin.', 502, 'github');
        }
        $bitis = strtotime((string) ($y['veri']['expires_at'] ?? '')) ?: time() + 3000;
        Api::guvenliYaz($dosya, (string) json_encode(['token' => $y['veri']['token'], 'bitis' => $bitis]));
        return (string) $y['veri']['token'];
    }

    /**
     * @param array<string,mixed>|null $govde
     * @return array{durum:int,veri:mixed}
     */
    private function ham(string $yontem, string $yol, ?array $govde, string $yetki): array
    {
        $c = curl_init($this->api . $yol);
        $basliklar = [
            'Accept: application/vnd.github+json',
            'X-GitHub-Api-Version: 2022-11-28',
            'User-Agent: arge-panel',
            'Authorization: ' . $yetki,
        ];
        if ($govde !== null) {
            $basliklar[] = 'Content-Type: application/json';
            curl_setopt($c, CURLOPT_POSTFIELDS, json_encode($govde, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
        }
        curl_setopt_array($c, [
            CURLOPT_CUSTOMREQUEST => $yontem,
            CURLOPT_HTTPHEADER => $basliklar,
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_CONNECTTIMEOUT => 10,
            CURLOPT_TIMEOUT => 45,
            CURLOPT_PROTOCOLS => CURLPROTO_HTTPS | CURLPROTO_HTTP,
            CURLOPT_SSL_VERIFYPEER => true,
            CURLOPT_SSL_VERIFYHOST => 2,
        ]);
        $yanit = curl_exec($c);
        $durum = (int) curl_getinfo($c, CURLINFO_RESPONSE_CODE);
        $hata = curl_errno($c);
        if (PHP_VERSION_ID < 80000) {
            curl_close($c);
        }
        if ($yanit === false || $hata) {
            Api::gunluk('hata', 'GitHub isteği başarısız', ['yol' => $this->gunlukYolu($yol), 'curl' => $hata]);
            throw new ApiHatasi('GitHub\'a ulaşılamadı. Lütfen biraz sonra tekrar deneyin.', 502, 'github');
        }
        return ['durum' => $durum, 'veri' => json_decode((string) $yanit, true)];
    }

    private function gunlukYolu(string $yol): string
    {
        return preg_replace('#/(blobs|commits|trees)/[0-9a-f]{40}#', '/$1/…', $yol) ?? $yol;
    }

    /**
     * Depoya istek. $yol daima "/repos/{sahip}/{depo}/" altındadır ve yalnızca bu sınıftaki
     * sabit kalıplarla oluşturulur.
     * @param array<string,mixed>|null $govde
     * @return array{durum:int,veri:mixed}
     */
    private function depo(string $yontem, string $yol, ?array $govde = null): array
    {
        $y = $this->ham($yontem, "/repos/{$this->sahip}/{$this->depo}{$yol}", $govde, 'token ' . $this->anahtar());
        if ($y['durum'] === 401) {
            // Anahtar süresinden önce geçersizleşmişse bir kez yenilenir.
            @unlink(Api::klasor('onbellek') . '/github-anahtar.json');
            $y = $this->ham($yontem, "/repos/{$this->sahip}/{$this->depo}{$yol}", $govde, 'token ' . $this->anahtar());
        }
        if ($y['durum'] >= 500 || $y['durum'] === 401 || $y['durum'] === 403) {
            Api::gunluk('hata', 'GitHub yanıtı', ['yol' => $this->gunlukYolu($yol), 'durum' => $y['durum']]);
            throw new ApiHatasi('GitHub işlemi tamamlanamadı. Lütfen biraz sonra tekrar deneyin.', 502, 'github');
        }
        return $y;
    }

    private static function sha(string $s): string
    {
        if (!preg_match('/^[0-9a-f]{40}$/', $s)) {
            throw new ApiHatasi('GitHub yanıtı beklenmedik.', 502, 'github');
        }
        return $s;
    }

    /* ── Sabit işlemler ──────────────────────────────────────────────── */

    public function dalBasi(): string
    {
        $y = $this->depo('GET', '/git/ref/heads/' . $this->dal);
        if ($y['durum'] !== 200) {
            throw new ApiHatasi('GitHub dalı okunamadı.', 502, 'github');
        }
        return self::sha((string) ($y['veri']['object']['sha'] ?? ''));
    }

    public function commitAgaci(string $commit): string
    {
        $y = $this->depo('GET', '/git/commits/' . self::sha($commit));
        if ($y['durum'] !== 200) {
            throw new ApiHatasi('GitHub commit okunamadı.', 502, 'github');
        }
        return self::sha((string) ($y['veri']['tree']['sha'] ?? ''));
    }

    /**
     * Ağacın tüm dosyaları: yol → [sha, boyut]. Ağaç değişmez olduğu için sha'ya göre önbelleklenir.
     * @return array<string,array{0:string,1:int}>
     */
    public function dosyalar(string $agac): array
    {
        $agac = self::sha($agac);
        $onbellek = Api::klasor('onbellek/agac') . '/' . $agac . '.json';
        $v = @json_decode((string) @file_get_contents($onbellek), true);
        if (is_array($v)) {
            return $v;
        }
        $y = $this->depo('GET', '/git/trees/' . $agac . '?recursive=1');
        if ($y['durum'] !== 200 || !is_array($y['veri']['tree'] ?? null)) {
            throw new ApiHatasi('GitHub dosya listesi okunamadı.', 502, 'github');
        }
        if (!empty($y['veri']['truncated'])) {
            throw new ApiHatasi('Depo dosya listesi çok büyük.', 502, 'github');
        }
        $liste = [];
        foreach ($y['veri']['tree'] as $d) {
            if (($d['type'] ?? '') === 'blob') {
                $liste[(string) $d['path']] = [(string) $d['sha'], (int) ($d['size'] ?? 0)];
            }
        }
        Api::guvenliYaz($onbellek, (string) json_encode($liste, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE));
        return $liste;
    }

    /** Dosya içeriği (sha'ya göre önbellekli; içerik sha'sı değişmez). */
    public function blob(string $sha): string
    {
        $sha = self::sha($sha);
        $onbellek = Api::klasor('onbellek/blob') . '/' . $sha;
        if (is_file($onbellek)) {
            return (string) file_get_contents($onbellek);
        }
        $y = $this->depo('GET', '/git/blobs/' . $sha);
        if ($y['durum'] !== 200 || ($y['veri']['encoding'] ?? '') !== 'base64') {
            throw new ApiHatasi('GitHub dosyası okunamadı.', 502, 'github');
        }
        $icerik = base64_decode(str_replace("\n", '', (string) $y['veri']['content']), true);
        if ($icerik === false) {
            throw new ApiHatasi('GitHub dosyası okunamadı.', 502, 'github');
        }
        Api::guvenliYaz($onbellek, $icerik);
        return $icerik;
    }

    public function blobOlustur(string $icerik): string
    {
        $y = $this->depo('POST', '/git/blobs', ['content' => base64_encode($icerik), 'encoding' => 'base64']);
        if ($y['durum'] !== 201) {
            throw new ApiHatasi('GitHub\'a dosya yazılamadı.', 502, 'github');
        }
        return self::sha((string) ($y['veri']['sha'] ?? ''));
    }

    /** @param list<array{path:string,mode:string,type:string,sha:?string}> $girdiler */
    public function agacOlustur(string $taban, array $girdiler): string
    {
        $y = $this->depo('POST', '/git/trees', ['base_tree' => self::sha($taban), 'tree' => $girdiler]);
        if ($y['durum'] !== 201) {
            Api::gunluk('hata', 'Ağaç oluşturulamadı', ['durum' => $y['durum']]);
            throw new ApiHatasi('GitHub\'a kayıt yapılamadı.', 502, 'github');
        }
        return self::sha((string) ($y['veri']['sha'] ?? ''));
    }

    /** @param array{name:string,email:string} $yazar */
    public function commitOlustur(string $mesaj, string $agac, string $ebeveyn, array $yazar): string
    {
        $y = $this->depo('POST', '/git/commits', [
            'message' => $mesaj,
            'tree' => self::sha($agac),
            'parents' => [self::sha($ebeveyn)],
            'author' => $yazar + ['date' => gmdate('Y-m-d\TH:i:s\Z')],
        ]);
        if ($y['durum'] !== 201) {
            throw new ApiHatasi('GitHub\'a kayıt yapılamadı.', 502, 'github');
        }
        return self::sha((string) ($y['veri']['sha'] ?? ''));
    }

    /**
     * Dalı yeni commit'e ilerletir. ZORLAMA YOK (force=false): dal bu arada başka bir
     * commit'e geçmişse false döner ve çağıran yeniden dener / çakışma bildirir.
     */
    public function dalIlerlet(string $commit): bool
    {
        $y = $this->depo('PATCH', '/git/refs/heads/' . $this->dal, ['sha' => self::sha($commit), 'force' => false]);
        if ($y['durum'] === 200) {
            return true;
        }
        if ($y['durum'] === 422 || $y['durum'] === 409) {
            return false;
        }
        throw new ApiHatasi('GitHub\'a kayıt yapılamadı.', 502, 'github');
    }

    /**
     * Commit için GitHub Actions çalışmaları (yalnızca okuma).
     * @return list<array{durum:string,sonuc:?string,ad:string,adres:string}>
     */
    public function calismalar(string $commit): array
    {
        $y = $this->depo('GET', '/actions/runs?head_sha=' . self::sha($commit) . '&per_page=10');
        if ($y['durum'] !== 200) {
            return [];
        }
        $liste = [];
        foreach ((array) ($y['veri']['workflow_runs'] ?? []) as $c) {
            $liste[] = [
                'durum' => (string) ($c['status'] ?? ''),
                'sonuc' => isset($c['conclusion']) ? (string) $c['conclusion'] : null,
                'ad' => (string) ($c['name'] ?? ''),
                'adres' => (string) ($c['html_url'] ?? ''),
                'kimlik' => (int) ($c['id'] ?? 0),
                'deneme' => (int) ($c['run_attempt'] ?? 1),
            ];
        }
        return $liste;
    }

    /**
     * $yeni commit'i $eski commit'ini içeriyor mu (aynı veya daha ileri)? Bilinmiyorsa null.
     */
    public function iceriyor(string $eski, string $yeni): ?bool
    {
        $y = $this->depo('GET', '/compare/' . self::sha($eski) . '...' . self::sha($yeni) . '?per_page=1');
        if ($y['durum'] !== 200) {
            return null;
        }
        $d = (string) ($y['veri']['status'] ?? '');
        return $d === 'identical' || $d === 'ahead';
    }

    /**
     * Başarısız bir çalışmada hangi işin başarısız olduğu (yalnızca okuma).
     * @return list<array{ad:string,sonuc:?string}>
     */
    public function isler(int $calisma): array
    {
        if ($calisma <= 0) {
            return [];
        }
        $y = $this->depo('GET', '/actions/runs/' . $calisma . '/jobs?per_page=20');
        if ($y['durum'] !== 200) {
            return [];
        }
        $liste = [];
        foreach ((array) ($y['veri']['jobs'] ?? []) as $i) {
            $liste[] = [
                'ad' => (string) ($i['name'] ?? ''),
                'sonuc' => isset($i['conclusion']) ? (string) $i['conclusion'] : null,
            ];
        }
        return $liste;
    }
}
