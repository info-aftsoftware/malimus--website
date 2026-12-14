#!/usr/bin/env node
/**
 * Derleme sonrası yayın denetimi: out/ klasörü sunucuya yüklenmeden önce
 * güvenlik yapılandırmasının (yükleme klasöründe betik engeli, panelin arama
 * motorlarına kapalı olması vb.) eksiksiz olduğunu doğrular.
 * Bir sorun bulunursa çıkış kodu 1 olur ve GitHub Actions yüklemeyi yapmaz.
 */
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import { denetle } from "./guvenlik-kurallari.mjs";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(KOK, "out");
if (!fs.existsSync(OUT)) {
  console.error("✖ out/ klasörü bulunamadı; önce siteyi derleyin.");
  process.exit(1);
}
const hatalar = denetle(OUT, "out");
for (const gerekli of ["index.html", "404.html", "admin/index.html", "admin/config.yml", "cms-api/index.php", "cms-api/.htaccess", "cms-api/_lib/.htaccess", "cms-api/_lib/sema.json", "robots.txt"]) {
  if (!fs.existsSync(path.join(OUT, gerekli))) hatalar.push(`out/${gerekli} bulunamadı.`);
}
const robots = fs.existsSync(path.join(OUT, "robots.txt")) ? fs.readFileSync(path.join(OUT, "robots.txt"), "utf8") : "";
if (!/Disallow:\s*\/admin\//.test(robots)) hatalar.push("out/robots.txt: /admin/ arama motorlarına kapatılmamış.");
if (hatalar.length) {
  console.error(`\n✖ Yayın denetimi başarısız (${hatalar.length} sorun):`);
  for (const h of hatalar) console.error(`  • ${h}`);
  console.error("\nSite yüklenmedi; canlı site önceki hâliyle çalışmaya devam eder.\n");
  process.exit(1);
}
console.log("✓ Yayın denetimi: güvenlik yapılandırması eksiksiz.");
