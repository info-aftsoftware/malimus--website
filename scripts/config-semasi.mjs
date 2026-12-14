/**
 * public/admin/config.yml'den her içerik dosyasının ÜST DÜZEY alan adlarını çıkarır.
 *
 * Projede YAML kütüphanesi yoktur; bu okuyucu yalnızca config.yml'in bu projedeki
 * düzenini (2 boşluklu girinti, "- name:" / "- label:" / "- { ... }" / "- &çapa" /
 * "- *çapa" alan satırları) okur. Sonuç, panelin (Decap'in) ayrıştırdığı yapılandırma
 * ile tarayıcı testinde karşılaştırılmıştır. Beklenmeyen bir yapı görülürse hata verir;
 * sessizce eksik şema üretmez.
 *
 * Dönüş: { dosyalar: [{ koleksiyon, ad, yol, alanlar }], klasorler: [{ koleksiyon, klasor, alanlar }] }
 */
import fs from "node:fs";

export function configSemasi(configYolu) {
  const satirlar = fs.readFileSync(configYolu, "utf8").split("\n");
  const girinti = (s) => s.match(/^ */)[0].length;
  const capalar = new Map();
  const koleksiyonlar = [];
  let koleksiyon = null;
  let dosya = null;
  let liste = null; // { alanlar: [], girinti }
  let bekleyen = null; // { capa, girinti, hedef }

  const alanEkle = (ad) => {
    if (!liste) return;
    if (liste.alanlar.includes(ad)) throw new Error(`config.yml: "${ad}" alanı aynı yerde iki kez tanımlı.`);
    liste.alanlar.push(ad);
  };

  satirlar.forEach((ham, i) => {
    const satir = ham.replace(/\s+#.*$/, "");
    if (!satir.trim() || /^\s*#/.test(satir)) return;
    const g = girinti(satir);
    const metin = satir.trim();

    // Bekleyen öğenin "name:" satırı
    if (bekleyen && g === bekleyen.girinti + 2) {
      const m = metin.match(/^name:\s*["']?([^"'\s]+)["']?$/);
      if (m) {
        if (bekleyen.capa) capalar.set(bekleyen.capa, m[1]);
        if (bekleyen.ustDuzey) alanEkle(m[1]);
        bekleyen = null;
        return;
      }
    } else if (bekleyen && g <= bekleyen.girinti) {
      if (bekleyen.ustDuzey) throw new Error(`config.yml ${i}. satır civarı: alanın "name" değeri bulunamadı.`);
      bekleyen = null;
    }

    // Üst düzey alan listesi bitti mi?
    if (liste && g < liste.girinti) liste = null;

    if (g === 2 && metin.startsWith("- name:")) {
      koleksiyon = { ad: metin.slice(7).trim(), klasor: null, dosyalar: null, alanlar: null };
      koleksiyonlar.push(koleksiyon);
      dosya = null;
      return;
    }
    if (!koleksiyon) return;
    if (g === 4 && metin.startsWith("folder:")) koleksiyon.klasor = metin.slice(7).trim();
    if (g === 4 && metin === "files:") koleksiyon.dosyalar = [];
    if (g === 4 && metin === "fields:") {
      koleksiyon.alanlar = [];
      liste = { alanlar: koleksiyon.alanlar, girinti: 6 };
      return;
    }
    if (koleksiyon.dosyalar && g === 6 && metin.startsWith("- name:")) {
      dosya = { ad: metin.slice(7).trim(), yol: null, alanlar: null };
      koleksiyon.dosyalar.push(dosya);
      return;
    }
    if (dosya && g === 8 && metin.startsWith("file:")) dosya.yol = metin.slice(5).trim();
    if (dosya && g === 8 && metin === "fields:") {
      dosya.alanlar = [];
      liste = { alanlar: dosya.alanlar, girinti: 10 };
      return;
    }

    // Liste öğeleri (her derinlikte çapaları topla; üst düzeydekileri alan say)
    if (!metin.startsWith("- ")) return;
    const ustDuzey = !!liste && g === liste.girinti;
    const govde = metin.slice(2).trim();
    let m;
    if ((m = govde.match(/^\*([\w-]+)$/))) {
      if (ustDuzey) {
        if (!capalar.has(m[1])) throw new Error(`config.yml ${i + 1}. satır: "*${m[1]}" çapası tanımsız.`);
        alanEkle(capalar.get(m[1]));
      }
      return;
    }
    const capa = (govde.match(/^&([\w-]+)/) || [])[1] || null;
    const kalan = capa ? govde.slice(capa.length + 1).trim() : govde;
    if ((m = kalan.match(/^\{.*\bname:\s*["']?([^"',}\s]+)/))) {
      if (capa) capalar.set(capa, m[1]);
      if (ustDuzey) alanEkle(m[1]);
      return;
    }
    if ((m = kalan.match(/^name:\s*["']?([^"'\s]+)["']?$/))) {
      if (capa) capalar.set(capa, m[1]);
      if (ustDuzey) alanEkle(m[1]);
      return;
    }
    if (capa || ustDuzey) bekleyen = { capa, girinti: g, ustDuzey };
  });

  const sonuc = { dosyalar: [], klasorler: [] };
  for (const k of koleksiyonlar) {
    if (k.klasor) {
      if (!k.alanlar?.length) throw new Error(`config.yml: "${k.ad}" koleksiyonunun alanları okunamadı.`);
      sonuc.klasorler.push({ koleksiyon: k.ad, klasor: k.klasor, alanlar: k.alanlar });
    }
    for (const d of k.dosyalar || []) {
      if (!d.yol || !d.alanlar?.length) throw new Error(`config.yml: "${k.ad}/${d.ad}" dosyasının alanları okunamadı.`);
      sonuc.dosyalar.push({ koleksiyon: k.ad, ad: d.ad, yol: d.yol, alanlar: d.alanlar });
    }
  }
  if (!sonuc.dosyalar.length) throw new Error("config.yml: hiç dosya tanımı okunamadı.");
  return sonuc;
}

const buDosya = new URL(import.meta.url).pathname;
if (process.argv[1] && process.argv[1] === buDosya) {
  console.log(JSON.stringify(configSemasi(process.argv[2] || "public/admin/config.yml"), null, 1));
}
