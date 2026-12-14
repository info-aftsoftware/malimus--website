#!/usr/bin/env node
/**
 * Yönetim panelindeki ikon seçicisi için ikon çizimlerini üretir:
 * src/lib/secenekler.json'daki her ikon için sitede kullanılan lucide-react
 * paketindeki çizim verisi public/admin/ikonlar.js dosyasına yazılır.
 * Böylece panelde ikonlar sitede göründüğü gibi önizlenir.
 *
 * secenekler.json'a ikon eklendiğinde:  pnpm cms:ikonlar
 * (İçerik doğrulayıcı, ikonlar.js ile secenekler.json uyumsuzsa uyarır.)
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const secenekler = JSON.parse(fs.readFileSync(path.join(KOK, "src/lib/secenekler.json"), "utf8"));
const KLASOR = path.join(KOK, "node_modules/lucide-react/dist/esm/icons");

/* Sitedeki `import { Ad } from "lucide-react"` ile aynı dosyayı bulmak için paketin
   dışa aktarım listesi okunur (eski adlar da dahil, ör. CheckCircle2 → circle-check). */
const dizin = fs.readFileSync(path.join(KOK, "node_modules/lucide-react/dist/esm/lucide-react.js"), "utf8");
function ikonDosyasi(ad) {
  for (const satir of dizin.split("\n")) {
    const m = satir.match(/^export \{ (.*) \} from '\.\/icons\/([a-z0-9-]+)\.js';$/);
    if (m && m[1].split(", ").includes(`default as ${ad}`)) return path.join(KLASOR, `${m[2]}.js`);
  }
  return null;
}

const ikonlar = {};
for (const ad of secenekler.ikonlar) {
  const dosya = ikonDosyasi(ad);
  if (!dosya || !fs.existsSync(dosya)) throw new Error(`lucide-react içinde "${ad}" ikonu bulunamadı.`);
  const { __iconNode } = await import(pathToFileURL(dosya).href);
  // React'e özgü "key" niteliği SVG'ye yazılmaz.
  ikonlar[ad] = __iconNode.map(([etiket, nitelikler]) => {
    const kopya = { ...nitelikler };
    delete kopya.key;
    return [etiket, kopya];
  });
}

const surum = JSON.parse(fs.readFileSync(path.join(KOK, "node_modules/lucide-react/package.json"), "utf8")).version;
const cikti =
  "/* Otomatik üretildi: node scripts/panel-ikonlari.mjs — elle düzenlemeyin.\n" +
  ` * Kaynak: lucide-react ${surum} (ISC lisansı). */\n` +
  `window.PANEL_IKONLARI = ${JSON.stringify(ikonlar)};\n`;
fs.writeFileSync(path.join(KOK, "public/admin/ikonlar.js"), cikti);
console.log(`✓ ${Object.keys(ikonlar).length} ikon → public/admin/ikonlar.js`);
