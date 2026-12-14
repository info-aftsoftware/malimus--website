#!/usr/bin/env node
/**
 * Decap CMS dosyalarını public/admin/decap/ klasörüne yerleştirir.
 *
 * Panel, üçüncü taraf bir CDN'e bağımlı olmadan kendi sunucumuzdan yüklenir.
 * Sürüm aşağıda sabittir; güncellemek için SURUM değerini değiştirip
 * `pnpm cms:decap-guncelle` komutunu çalıştırın ve paneli lokalde test edin.
 *
 * npm, paketi indirirken kayıt defterindeki bütünlük özetini (sha512)
 * kendiliğinden doğrular; ayrıca aşağıdaki BUTUNLUK değeriyle karşılaştırılır.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { YAMA_SURUMU, YAMALAR, yamalariUygula } from "./decap-yamalar.mjs";

const SURUM = "3.17.3";
// npm kayıt defterindeki bütünlük özeti. Sürüm değişirse bu değer de güncellenmelidir
// (`npm view decap-cms@<sürüm> dist.integrity`).
const BUTUNLUK =
  process.env.DECAP_BUTUNLUK ??
  "sha512-aoNAV1throw76ieMmCVe5qb3EbhbbFdXwG+fTupQqvKVwJYnJVQiFdAwvWeP9+H5prNeXS6mrVbW9cxGD/m6tg==";

if (SURUM !== YAMA_SURUMU) {
  throw new Error(`Yamalar ${YAMA_SURUMU} için hazırlandı; ${SURUM} için scripts/decap-yamalar.mjs güncellenmeli.`);
}

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HEDEF = path.join(KOK, "public/admin/decap");
const gecici = fs.mkdtempSync(path.join(os.tmpdir(), "decap-"));

try {
  const npm = process.platform === "win32" ? "npm.cmd" : "npm";
  const cikti = JSON.parse(
    execFileSync(npm, ["pack", `decap-cms@${SURUM}`, "--json", "--pack-destination", gecici], {
      encoding: "utf8",
    }),
  )[0];
  if (BUTUNLUK && cikti.integrity !== BUTUNLUK) {
    throw new Error(`Bütünlük özeti eşleşmedi: ${cikti.integrity}`);
  }
  execFileSync("tar", ["-xzf", path.join(gecici, cikti.filename), "-C", gecici]);
  const dist = path.join(gecici, "package/dist");

  fs.rmSync(HEDEF, { recursive: true, force: true });
  fs.mkdirSync(HEDEF, { recursive: true });

  const dosyalar = fs
    .readdirSync(dist)
    .filter(
      (f) =>
        /^(\d+\.)?decap-cms\.js$/.test(f) ||
        f === "decap-cms.js.LICENSE.txt" ||
        f.endsWith(".wasm"),
    );
  for (const f of dosyalar) fs.copyFileSync(path.join(dist, f), path.join(HEDEF, f));
  // Panel düzeltmeleri (bkz. scripts/decap-yamalar.mjs). Uygulanamazsa betik hata verir.
  const ana = path.join(HEDEF, "decap-cms.js");
  fs.writeFileSync(ana, yamalariUygula(fs.readFileSync(ana, "utf8")).metin);
  const paket = JSON.parse(fs.readFileSync(path.join(gecici, "package/package.json"), "utf8"));
  fs.writeFileSync(
    path.join(HEDEF, "SURUM.txt"),
    `decap-cms ${SURUM}\nLisans: ${paket.license} (https://github.com/decaporg/decap-cms)\n` +
      `npm bütünlük özeti: ${cikti.integrity}\n` +
      "Paketlenmiş bağımlılıkların lisansları: decap-cms.js.LICENSE.txt\n" +
      `decap-cms.js dosyasına ${YAMALAR.length} düzeltme uygulanmıştır (scripts/decap-yamalar.mjs).\n`,
  );
  console.log(`✓ Decap CMS ${SURUM} yerleştirildi (${dosyalar.length} dosya) → public/admin/decap/`);
  console.log(`  npm bütünlük özeti: ${cikti.integrity}`);
} finally {
  fs.rmSync(gecici, { recursive: true, force: true });
}
