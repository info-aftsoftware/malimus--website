#!/usr/bin/env node
/**
 * Yerel test ortamını hazırlar (yalnızca bu bilgisayar; gerçek GitHub/Hostinger kullanılmaz):
 *   .yerel-test/depo.git          → projenin anlık görüntüsüyle yerel "GitHub deposu" (çıplak git)
 *   .yerel-test/github-app.pem    → TEST amaçlı RSA anahtarı (gerçek GitHub App anahtarı DEĞİL)
 *   .yerel-test/cms-api-veri/     → kullanıcılar, oturumlar, günlükler
 *   cms-api-config.php            → yerel API ayarı (git'e eklenmez)
 *   test kullanıcıları            → .yerel-test/test-kullanicilari.txt
 *
 *   node scripts/yerel-kurulum.mjs            (var olanları korur)
 *   node scripts/yerel-kurulum.mjs --sifirla  (deposu ve verileri sıfırdan kurar)
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const TEST = path.join(KOK, ".yerel-test");
const DEPO = path.join(TEST, "depo.git");
const sifirla = process.argv.includes("--sifirla");

if (sifirla) fs.rmSync(TEST, { recursive: true, force: true });
fs.mkdirSync(TEST, { recursive: true, mode: 0o700 });

const BENZETIM = { app_id: "999001", kurulum_id: "4242", sahip: "yerel", depo: "arge-site", dal: "main" };
fs.writeFileSync(path.join(TEST, "github-benzetim.json"), JSON.stringify(BENZETIM, null, 2));

const pem = path.join(TEST, "github-app.pem");
if (!fs.existsSync(pem)) {
  const { privateKey, publicKey } = crypto.generateKeyPairSync("rsa", { modulusLength: 2048 });
  fs.writeFileSync(pem, privateKey.export({ type: "pkcs1", format: "pem" }), { mode: 0o600 });
  fs.writeFileSync(path.join(TEST, "github-app.pub.pem"), publicKey.export({ type: "spki", format: "pem" }));
}

if (!fs.existsSync(DEPO)) {
  execFileSync("git", ["init", "--bare", "-q", "-b", "main", DEPO]);
  const g = (args, ek = {}) =>
    execFileSync("git", ["--git-dir", DEPO, "--work-tree", KOK, ...args], {
      cwd: KOK,
      env: { ...process.env, GIT_AUTHOR_NAME: "Gelistirici", GIT_AUTHOR_EMAIL: "dev@example.invalid", GIT_COMMITTER_NAME: "Gelistirici", GIT_COMMITTER_EMAIL: "dev@example.invalid", ...ek },
    }).toString().trim();
  g(["add", "-A"]);
  const agac = g(["write-tree"]);
  const commit = execFileSync("git", ["--git-dir", DEPO, "commit-tree", agac, "-m", "Yerel test deposu: başlangıç"], {
    env: { ...process.env, GIT_AUTHOR_NAME: "Gelistirici", GIT_AUTHOR_EMAIL: "dev@example.invalid", GIT_COMMITTER_NAME: "Gelistirici", GIT_COMMITTER_EMAIL: "dev@example.invalid" },
  }).toString().trim();
  execFileSync("git", ["--git-dir", DEPO, "update-ref", "refs/heads/main", commit]);
  const sayi = execFileSync("git", ["--git-dir", DEPO, "ls-tree", "-r", "--name-only", "main"]).toString().trim().split("\n").length;
  console.log(`✓ Yerel depo oluşturuldu: ${sayi} dosya, commit ${commit.slice(0, 7)}`);
}

const veri = path.join(TEST, "cms-api-veri");
fs.mkdirSync(veri, { recursive: true, mode: 0o700 });
const ayar = path.join(KOK, "cms-api-config.php");
const q = (s) => `'${String(s).replace(/\\/g, "\\\\").replace(/'/g, "\\'")}'`;
fs.writeFileSync(
  ayar,
  `<?php
// YEREL TEST AYARI — scripts/yerel-kurulum.mjs üretti. Git'e eklenmez. Üretimde kullanılmaz.
return [
    'veri_klasoru' => ${q(veri)},
    'izinli_kokenler' => ['http://127.0.0.1:8090', 'http://localhost:8090'],
    'guvenli_cerez' => false,
    'oturum' => ['bosta_dakika' => (int) (getenv('PANEL_BOSTA_DAKIKA') ?: 30), 'en_uzun_saat' => 8],
    'github' => [
        'api' => 'http://127.0.0.1:8092',
        'app_id' => ${q(BENZETIM.app_id)},
        'kurulum_id' => ${q(BENZETIM.kurulum_id)},
        'ozel_anahtar_dosyasi' => ${q(pem)},
        'sahip' => ${q(BENZETIM.sahip)},
        'depo' => ${q(BENZETIM.depo)},
        'dal' => 'main',
    ],
];
`,
  { mode: 0o600 },
);

const bilgi = path.join(TEST, "test-kullanicilari.txt");
if (!fs.existsSync(path.join(veri, "kullanicilar.json"))) {
  const satirlar = [];
  for (const [kullaniciAdi, ad, rol] of [
    ["MusteriTest", "Müşteri Test", "musteri"],
    ["GelistiriciTest", "Geliştirici Test", "gelistirici"],
  ]) {
    const sifre = "Yerel-" + crypto.randomBytes(9).toString("base64url");
    execFileSync("php", [path.join(KOK, "scripts/panel-kullanici.php"), "ekle", kullaniciAdi, ad, rol], { env: { ...process.env, PANEL_SIFRE: sifre } });
    satirlar.push(`${kullaniciAdi}\t${sifre}\t${rol}`);
  }
  fs.writeFileSync(bilgi, "# YEREL TEST hesapları (yalnızca bu bilgisayar)\n" + satirlar.join("\n") + "\n", { mode: 0o600 });
}
console.log("✓ Yerel test ortamı hazır. Test hesapları:", path.relative(KOK, bilgi));
