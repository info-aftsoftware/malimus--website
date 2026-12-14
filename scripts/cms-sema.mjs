/**
 * public/admin/config.yml → public/cms-api/_lib/sema.json
 *
 * Sunucu tarafı içerik API'si (public/cms-api) hangi dosyaların düzenlenebileceğini ve her
 * dosyanın hangi alanları hangi türde içerebileceğini bu dosyadan okur. PHP'de YAML
 * ayrıştırıcı bulunmadığı için şema derleme öncesinde JSON'a çevrilir ve depoya eklenir.
 *
 *   node scripts/cms-sema.mjs            → sema.json'u yeniden üretir
 *   node scripts/cms-sema.mjs --denetle  → sema.json güncel değilse hata verir
 *                                          (icerik-dogrula.mjs bunu çağırır)
 */
import fs from "node:fs";
import path from "node:path";
import yaml from "js-yaml";

const KOK = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const CONFIG = path.join(KOK, "public/admin/config.yml");
const HEDEF = path.join(KOK, "public/cms-api/_lib/sema.json");
const SECENEKLER = path.join(KOK, "src/lib/secenekler.json");

const BILINEN = new Set([
  "string", "text", "markdown", "boolean", "number", "datetime", "select", "relation", "image",
  "object", "list", "hidden",
  // panel.js özel alanları
  "etiketler", "baglanti", "vurguluBaslik", "bicimliMetin", "ikon", "kategoriKimligi",
]);

function alanCevir(a, yol) {
  const tur = a.widget || "string";
  if (!BILINEN.has(tur)) throw new Error(`${yol}: bilinmeyen alan türü "${tur}"`);
  const s = { ad: a.name, etiket: a.label || a.name, tur, zorunlu: a.required !== false };
  if (a.pattern) s.desen = [String(a.pattern[0]), String(a.pattern[1] || "Geçersiz biçim.")];
  if (a.options) s.secenekler = a.options.map((o) => (o && typeof o === "object" ? String(o.value) : String(o)));
  if (a.multiple) s.cok = true;
  if (a.value_type) s.deger_turu = a.value_type;
  if (a.min !== undefined) s.min = a.min;
  if (a.max !== undefined) s.max = a.max;
  if (tur === "image") s.medya = { klasor: a.media_folder || null, genel: a.public_folder || null };
  if (tur === "relation") s.iliski = { koleksiyon: a.collection, dosya: a.file || null, deger: a.value_field };
  if (a.fields) s.alanlar = a.fields.map((f) => alanCevir(f, `${yol}.${f.name}`));
  if (a.field) s.alan = alanCevir(a.field, `${yol}.${a.field.name}`);
  if (a.types) {
    s.tur_anahtari = a.typeKey || "type";
    s.turler = Object.fromEntries(a.types.map((t) => [t.name, (t.fields || []).map((f) => alanCevir(f, `${yol}<${t.name}>.${f.name}`))]));
  }
  return s;
}

export function semaUret() {
  const cfg = yaml.load(fs.readFileSync(CONFIG, "utf8"));
  const sema = {
    surum: 1,
    aciklama: "OTOMATİK ÜRETİLİR (scripts/cms-sema.mjs). Elle düzenlemeyin.",
    medya: { klasor: cfg.media_folder, genel: cfg.public_folder },
    dosyalar: {},
    klasorler: {},
    secenekler: Object.fromEntries(
      Object.entries(JSON.parse(fs.readFileSync(SECENEKLER, "utf8"))).filter(([k]) => !k.startsWith("$")),
    ),
  };
  for (const k of cfg.collections) {
    if (k.folder) {
      sema.klasorler[k.folder] = {
        koleksiyon: k.name,
        etiket: k.label_singular || k.label,
        uzanti: k.extension || "json",
        olusturma: k.create === true,
        silme: k.delete !== false,
        alanlar: k.fields.map((f) => alanCevir(f, `${k.name}.${f.name}`)),
      };
    }
    for (const d of k.files || []) {
      sema.dosyalar[d.file] = {
        koleksiyon: k.name,
        ad: d.name,
        etiket: d.label || d.name,
        alanlar: d.fields.map((f) => alanCevir(f, `${k.name}/${d.name}.${f.name}`)),
      };
    }
  }
  return JSON.stringify(sema, null, 1) + "\n";
}

const buDosya = new URL(import.meta.url).pathname;
if (process.argv[1] && path.resolve(process.argv[1]) === buDosya) {
  const yeni = semaUret();
  if (process.argv.includes("--denetle")) {
    const eski = fs.existsSync(HEDEF) ? fs.readFileSync(HEDEF, "utf8") : "";
    if (eski !== yeni) {
      console.error("✗ public/cms-api/_lib/sema.json güncel değil: `pnpm cms:sema` çalıştırın.");
      process.exit(1);
    }
    console.log("✓ İçerik API şeması güncel.");
  } else {
    fs.mkdirSync(path.dirname(HEDEF), { recursive: true });
    fs.writeFileSync(HEDEF, yeni);
    console.log("✓ Şema üretildi:", path.relative(KOK, HEDEF));
  }
}
