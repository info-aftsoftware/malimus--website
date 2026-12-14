#!/usr/bin/env node
/**
 * İÇERİK DOĞRULAYICI
 *
 * content/ klasöründeki tüm JSON dosyalarını derlemeden önce kontrol eder.
 * Hata bulunursa derleme durur ve canlı site, bir önceki sağlam hâliyle kalır.
 * GitHub Actions'ta "Siteyi yayınla" iş akışının bir adımı olarak da çalışır.
 *
 * Kullanım:  node scripts/icerik-dogrula.mjs
 * Bağımlılık gerektirmez (yalnızca Node.js).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ICERIK = path.join(KOK, "content");
const PUBLIC = path.join(KOK, "public");
// Site içi adres "/" ile (ama "//" veya "/\\" değil), dış adres http(s), e-posta veya telefon
const GUVENLI_ADRES = /^(\/(?![/\\])|#|https?:\/\/|mailto:|tel:)/i;
const SECENEKLER = JSON.parse(
  fs.readFileSync(path.join(KOK, "src/lib/secenekler.json"), "utf8"),
);

const hatalar = [];
const uyarilar = [];

/* ─── Yardımcılar ─────────────────────────────────────────────────────────── */

function oku(goreli) {
  const tam = path.join(ICERIK, goreli);
  if (!fs.existsSync(tam)) {
    hatalar.push(`content/${goreli}: dosya bulunamadı.`);
    return null;
  }
  try {
    return JSON.parse(fs.readFileSync(tam, "utf8"));
  } catch (e) {
    hatalar.push(`content/${goreli}: dosya bozuk, JSON olarak okunamadı (${e.message}).`);
    return null;
  }
}

function denetci(dosya) {
  const yer = (alan) => `content/${dosya} → ${alan}`;
  const d = {
    metin(nesne, alan, { zorunlu = true, enFazla } = {}) {
      const v = nesne?.[alan];
      if (v === undefined || v === null || (typeof v === "string" && v.trim() === "")) {
        if (zorunlu) hatalar.push(`${yer(alan)}: bu alan boş bırakılamaz.`);
        return;
      }
      if (typeof v !== "string") return hatalar.push(`${yer(alan)}: metin olmalı.`);
      if (enFazla && v.length > enFazla)
        uyarilar.push(`${yer(alan)}: ${v.length} karakter; ${enFazla} karakterden kısa tutulması önerilir.`);
    },
    liste(nesne, alan, { enAz = 0, enFazla, zorunlu = true } = {}) {
      const v = nesne?.[alan];
      if (v === undefined || v === null) {
        if (zorunlu) hatalar.push(`${yer(alan)}: liste bulunamadı.`);
        return [];
      }
      if (!Array.isArray(v)) {
        hatalar.push(`${yer(alan)}: liste olmalı.`);
        return [];
      }
      if (v.length < enAz) hatalar.push(`${yer(alan)}: en az ${enAz} öğe olmalı.`);
      if (enFazla !== undefined && v.length > enFazla)
        hatalar.push(`${yer(alan)}: en fazla ${enFazla} öğe olabilir (şu an ${v.length}).`);
      return v;
    },
    metinListesi(nesne, alan, secenek = {}) {
      const liste = d.liste(nesne, alan, secenek);
      liste.forEach((x, i) => {
        if (typeof x !== "string" || x.trim() === "")
          hatalar.push(`${yer(`${alan}[${i + 1}]`)}: boş madde var; silin veya doldurun.`);
      });
      return liste;
    },
    secim(nesne, alan, izinli, { zorunlu = true } = {}) {
      const v = nesne?.[alan];
      if (v === undefined || v === null || v === "") {
        if (zorunlu) hatalar.push(`${yer(alan)}: bir seçim yapılmalı.`);
        return;
      }
      if (!izinli.includes(v))
        hatalar.push(`${yer(alan)}: "${v}" geçerli bir seçenek değil.`);
    },
    baglanti(nesne, alan, { zorunlu = true } = {}) {
      const v = nesne?.[alan];
      if (!v) {
        if (zorunlu) hatalar.push(`${yer(alan)}: bağlantı boş bırakılamaz.`);
        return;
      }
      if (!GUVENLI_ADRES.test(String(v).trim()))
        hatalar.push(
          `${yer(alan)}: "${v}" geçerli bir bağlantı değil. "/" ile başlayan site içi adres veya "https://" ile başlayan tam adres girin.`,
        );
    },
    gorsel(nesne, alan, { zorunlu = true } = {}) {
      const v = nesne?.[alan];
      if (!v) {
        if (zorunlu) hatalar.push(`${yer(alan)}: görsel seçilmedi.`);
        return;
      }
      if (/^https?:\/\//i.test(v)) return;
      if (!String(v).startsWith("/"))
        return hatalar.push(`${yer(alan)}: görsel yolu "/" ile başlamalı.`);
      const dosyaYolu = path.join(PUBLIC, decodeURIComponent(String(v).split(/[?#]/)[0]));
      if (!dosyaYolu.startsWith(PUBLIC) || !fs.existsSync(dosyaYolu))
        hatalar.push(`${yer(alan)}: "${v}" görsel dosyası bulunamadı. Görseli panelden yeniden yükleyin.`);
    },
    buton(nesne, alan) {
      const b = nesne?.[alan];
      if (!b || typeof b !== "object") return hatalar.push(`${yer(alan)}: buton bilgileri eksik.`);
      d.metin(b, "metin");
      d.baglanti(b, "baglanti");
    },
    vurgu(nesne, alan) {
      const v = nesne?.[alan];
      if (typeof v !== "string") return;
      const acik = (v.match(/\[\[/g) || []).length;
      const kapali = (v.match(/\]\]/g) || []).length;
      if (acik !== kapali)
        hatalar.push(`${yer(alan)}: vurgu işaretleri eşleşmiyor. Vurgulanacak kelimeleri [[ ve ]] arasına alın.`);
    },
  };
  return d;
}

/* ─── Ayarlar ─────────────────────────────────────────────────────────────── */

const genel = oku("ayarlar/genel.json");
if (genel) {
  const d = denetci("ayarlar/genel.json");
  ["markaAdi", "markaAltBasligi", "kurumAdi", "ticariUnvan", "logoAciklamasi", "uyelikRozeti"].forEach(
    (a) => d.metin(genel, a),
  );
  d.gorsel(genel, "logo");
  d.liste(genel, "istatistikler", { enAz: 2, enFazla: 4 }).forEach((s, i) => {
    const di = denetci(`ayarlar/genel.json → istatistikler[${i + 1}]`);
    di.metin(s, "deger");
    di.metin(s, "anaSayfaEtiketi");
    di.metin(s, "hakkimizdaEtiketi");
  });
}

const iletisim = oku("ayarlar/iletisim.json");
if (iletisim) {
  const d = denetci("ayarlar/iletisim.json");
  ["telefon", "eposta", "adres", "ilce", "il", "calismaSaatleri"].forEach((a) => d.metin(iletisim, a));
  d.metin(iletisim, "katDaire", { zorunlu: false });
  d.metin(iletisim, "whatsapp", { zorunlu: false });
  // Panelle aynı kural: 10–15 rakam; arada boşluk, tire veya parantez olabilir.
  const TELEFON = /^\+?[0-9](?:[ ()-]?[0-9]){9,14}$/;
  if (iletisim.telefon && !TELEFON.test(String(iletisim.telefon).trim()))
    hatalar.push("content/ayarlar/iletisim.json → telefon: geçerli bir telefon numarası değil (örnek: 0 533 613 3485).");
  if (iletisim.whatsapp && String(iletisim.whatsapp).trim() && !TELEFON.test(String(iletisim.whatsapp).trim()))
    hatalar.push("content/ayarlar/iletisim.json → whatsapp: geçerli bir telefon numarası değil (boş bırakılırsa telefon kullanılır).");
  if (iletisim.eposta && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(iletisim.eposta))
    hatalar.push("content/ayarlar/iletisim.json → eposta: geçerli bir e-posta adresi değil.");
}

const menu = oku("ayarlar/menu.json");
if (menu) {
  const d = denetci("ayarlar/menu.json → ustMenu");
  ["anaSayfa", "hizmetler", "mevzuat", "makaleler", "hakkimizda", "iletisim", "butonMetni"].forEach(
    (a) => d.metin(menu.ustMenu, a),
  );
  d.baglanti(menu.ustMenu, "butonBaglantisi");
  const a = denetci("ayarlar/menu.json → altBilgi");
  ["aciklama", "hizmetlerBasligi", "mevzuatBasligi", "iletisimBasligi", "yolTarifiMetni", "whatsappButonu", "telifMetni"].forEach(
    (x) => a.metin(menu.altBilgi, x),
  );
  a.liste(menu.altBilgi, "mevzuatBaglantilari").forEach((l, i) => {
    const di = denetci(`ayarlar/menu.json → altBilgi.mevzuatBaglantilari[${i + 1}]`);
    di.metin(l, "etiket");
    di.baglanti(l, "baglanti");
  });
}

const katDosya = oku("ayarlar/kategoriler.json");
const kategoriAdlari = [];
/** Kategori kimliği → adı. Makaleler kategoriye bu değişmeyen kimlikle bağlanır. */
const kategoriKimlikleri = new Map();
if (katDosya) {
  const d = denetci("ayarlar/kategoriler.json");
  d.liste(katDosya, "kategoriler", { enAz: 1 }).forEach((k, i) => {
    const di = denetci(`ayarlar/kategoriler.json → kategoriler[${i + 1}]`);
    di.metin(k, "ad");
    di.metin(k, "id");
    di.secim(k, "renk", SECENEKLER.kategoriRenkleri);
    if (k?.id) {
      if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(k.id)))
        hatalar.push(`content/ayarlar/kategoriler.json: "${k.id}" geçerli bir kategori kimliği değil.`);
      if (kategoriKimlikleri.has(k.id))
        hatalar.push(`content/ayarlar/kategoriler.json: "${k.id}" kimliği iki kategoride kullanılmış.`);
      kategoriKimlikleri.set(k.id, k.ad);
    }
    if (k?.ad) {
      if (kategoriAdlari.some((a) => a.toLocaleLowerCase("tr") === String(k.ad).toLocaleLowerCase("tr")))
        hatalar.push(`content/ayarlar/kategoriler.json: "${k.ad}" kategorisi iki kez tanımlanmış.`);
      kategoriAdlari.push(k.ad);
    }
  });
}
const kullanilanKategoriler = new Set();

const seo = oku("ayarlar/seo.json");
if (seo) {
  const d = denetci("ayarlar/seo.json");
  d.metin(seo, "varsayilanBaslik", { enFazla: 70 });
  d.metin(seo, "varsayilanAciklama", { enFazla: 320 });
  d.metin(seo, "paylasimAciklamasi");
  d.metin(seo, "kurumAciklamasi");
  d.gorsel(seo, "paylasimGorseli", { zorunlu: false });
  d.metinListesi(seo, "anahtarKelimeler");
  d.metinListesi(seo, "alternatifAdlar", { zorunlu: false });
  d.metinListesi(seo, "uzmanlikAlanlari", { zorunlu: false });
  d.metinListesi(seo, "makaleEkAnahtarKelimeleri", { zorunlu: false });
  for (const sayfa of ["hizmetler", "mevzuat", "hakkimizda", "iletisim", "makaleler"]) {
    const ds = denetci(`ayarlar/seo.json → sayfalar.${sayfa}`);
    ds.metin(seo.sayfalar?.[sayfa], "baslik", { enFazla: 60 });
    ds.metin(seo.sayfalar?.[sayfa], "aciklama", { enFazla: 320 });
    ds.metinListesi(seo.sayfalar?.[sayfa], "anahtarKelimeler", { zorunlu: false });
  }
}

/* ─── Sayfalar ────────────────────────────────────────────────────────────── */

const ana = oku("sayfalar/anasayfa.json");
if (ana) {
  const d = denetci("sayfalar/anasayfa.json");
  d.metin(ana, "baslik");
  d.vurgu(ana, "baslik");
  d.metin(ana, "aciklama");
  d.buton(ana, "birincilButon");
  d.buton(ana, "ikincilButon");
  d.metinListesi(ana, "guvenRozetleri", { zorunlu: false });
}

const hiz = oku("sayfalar/hizmetler.json");
if (hiz) {
  const d = denetci("sayfalar/hizmetler.json");
  ["rozet", "baslik", "aciklama", "kartButonMetni"].forEach((a) => d.metin(hiz, a));
  d.vurgu(hiz, "baslik");
  d.baglanti(hiz, "kartButonBaglantisi");
  d.liste(hiz, "hizmetler", { enAz: 1 }).forEach((h, i) => {
    const di = denetci(`sayfalar/hizmetler.json → hizmetler[${i + 1}]`);
    di.metin(h, "baslik");
    di.metin(h, "aciklama");
    di.metin(h, "kisaAd", { zorunlu: false });
    di.secim(h, "ikon", SECENEKLER.ikonlar);
    di.secim(h, "renk", SECENEKLER.vurguRenkleri);
  });
  const ab = denetci("sayfalar/hizmetler.json → altBolum");
  ["ustBaslik", "metin", "butonMetni"].forEach((a) => ab.metin(hiz.altBolum, a));
  ab.baglanti(hiz.altBolum, "butonBaglantisi");
}

const mev = oku("sayfalar/mevzuat.json");
if (mev) {
  const d = denetci("sayfalar/mevzuat.json");
  ["rozet", "baslik", "aciklama", "tesvikListesiBasligi"].forEach((a) => d.metin(mev, a));
  d.vurgu(mev, "baslik");
  d.baglanti(mev, "butonBaglantisi");
  d.liste(mev, "kanunlar", { enAz: 1 }).forEach((k, i) => {
    const di = denetci(`sayfalar/mevzuat.json → kanunlar[${i + 1}]`);
    ["kanunNo", "kanunAdi", "rozet", "aciklama", "butonMetni"].forEach((a) => di.metin(k, a));
    di.secim(k, "renk", SECENEKLER.vurguRenkleri);
    di.liste(k, "tesvikler", { enAz: 1 }).forEach((t, j) => {
      const dt = denetci(`sayfalar/mevzuat.json → kanunlar[${i + 1}].tesvikler[${j + 1}]`);
      dt.metin(t, "baslik");
      dt.metin(t, "aciklama");
      dt.metin(t, "rozet");
    });
  });
  const dh = denetci("sayfalar/mevzuat.json → hatirlatma");
  dh.metin(mev.hatirlatma, "baslik");
  dh.metin(mev.hatirlatma, "metin");
}

const hak = oku("sayfalar/hakkimizda.json");
if (hak) {
  const d = denetci("sayfalar/hakkimizda.json");
  ["rozet", "baslik", "aciklama", "sertifikaBasligi"].forEach((a) => d.metin(hak, a));
  d.vurgu(hak, "baslik");
  const o = denetci("sayfalar/hakkimizda.json → firmaOzeti");
  ["ustBaslik", "baslik", "metin", "butonMetni"].forEach((a) => o.metin(hak.firmaOzeti, a));
  o.baglanti(hak.firmaOzeti, "butonBaglantisi");
  o.liste(hak.firmaOzeti, "rozetler", { zorunlu: false }).forEach((r, i) => {
    const dr = denetci(`sayfalar/hakkimizda.json → firmaOzeti.rozetler[${i + 1}]`);
    dr.metin(r, "metin");
    dr.secim(r, "ikon", SECENEKLER.ikonlar);
  });
}

const ekip = oku("sayfalar/ekip.json");
if (ekip) {
  const d = denetci("sayfalar/ekip.json");
  const uyeler = d.liste(ekip, "uyeler", { enAz: 1 });
  uyeler.forEach((u, i) => {
    const du = denetci(`sayfalar/ekip.json → uyeler[${i + 1}]`);
    ["ad", "unvan", "fotoAciklamasi"].forEach((a) => du.metin(u, a));
    du.metin(u, "unvanOneki", { zorunlu: false });
    du.gorsel(u, "foto");
    du.secim(u, "vurguRengi", SECENEKLER.vurguRenkleri);
    du.metinListesi(u, "biyografi", { enAz: 1 });
    du.metinListesi(u, "sertifikalar", { zorunlu: false });
    if (u?.anaSayfadaGoster) du.secim(u, "anaSayfaFotoOrani", SECENEKLER.fotoOranlari, { zorunlu: false });
  });
  const anaSayfadakiler = uyeler.filter((u) => u?.anaSayfadaGoster).length;
  if (anaSayfadakiler > 2)
    hatalar.push(
      `content/sayfalar/ekip.json: ana sayfada en fazla 2 ekip üyesi gösterilebilir (şu an ${anaSayfadakiler}). Fazla olanlarda "Ana sayfada göster" seçeneğini kapatın.`,
    );
}

const neden = oku("sayfalar/neden-biz.json");
if (neden) {
  const d = denetci("sayfalar/neden-biz.json");
  ["rozet", "baslik", "aciklama"].forEach((a) => d.metin(neden, a));
  d.vurgu(neden, "baslik");
  const k = denetci("sayfalar/neden-biz.json → uzmanlikKarti");
  ["baslik", "aciklama", "butonMetni"].forEach((a) => k.metin(neden.uzmanlikKarti, a));
  k.vurgu(neden.uzmanlikKarti, "baslik");
  k.baglanti(neden.uzmanlikKarti, "butonBaglantisi");
  k.metinListesi(neden.uzmanlikKarti, "maddeler");
  d.liste(neden, "kartlar", { enAz: 1 }).forEach((c, i) => {
    const dc = denetci(`sayfalar/neden-biz.json → kartlar[${i + 1}]`);
    dc.metin(c, "baslik");
    dc.metin(c, "aciklama");
    dc.secim(c, "ikon", SECENEKLER.ikonlar);
    dc.secim(c, "renk", SECENEKLER.vurguRenkleri);
  });
  const b = denetci("sayfalar/neden-biz.json → altBanner");
  ["ustBaslik", "metin", "butonMetni"].forEach((a) => b.metin(neden.altBanner, a));
  b.baglanti(neden.altBanner, "butonBaglantisi");
}

const ilts = oku("sayfalar/iletisim.json");
if (ilts) {
  const d = denetci("sayfalar/iletisim.json");
  ["rozet", "baslik", "aciklama", "whatsappKartMetni", "yolTarifiButonu"].forEach((a) => d.metin(ilts, a));
  d.vurgu(ilts, "baslik");
  const f = denetci("sayfalar/iletisim.json → form");
  ["baslik", "gonderButonu", "basariBasligi", "basariMetni", "yeniMesajButonu", "telefonOnMetni"].forEach((a) =>
    f.metin(ilts.form, a),
  );
  f.metinListesi(ilts.form, "konular", { enAz: 1 });
}

const mks = oku("sayfalar/makaleler.json");
if (mks) {
  const d = denetci("sayfalar/makaleler.json");
  ["rozet", "baslik", "aciklama"].forEach((a) => d.metin(mks, a));
  d.vurgu(mks, "baslik");
  const k = denetci("sayfalar/makaleler.json → danismaKutusu");
  ["baslik", "metin", "butonMetni"].forEach((a) => k.metin(mks.danismaKutusu, a));
  k.metin(mks.danismaKutusu, "altNot", { zorunlu: false });
  k.baglanti(mks.danismaKutusu, "butonBaglantisi");
  const b = denetci("sayfalar/makaleler.json → altBanner");
  ["ustBaslik", "baslik", "altBaslik"].forEach((a) => b.metin(mks.altBanner, a));
  b.buton(mks.altBanner, "birincilButon");
  b.buton(mks.altBanner, "ikincilButon");
}

const vid = oku("sayfalar/videolar.json");
if (vid) {
  const d = denetci("sayfalar/videolar.json");
  d.liste(vid, "videolar", { zorunlu: false }).forEach((v, i) => {
    const dv = denetci(`sayfalar/videolar.json → videolar[${i + 1}]`);
    dv.metin(v, "youtube");
    dv.metin(v, "baslik");
    const id = String(v?.youtube ?? "").trim();
    const gecerli =
      /^[A-Za-z0-9_-]{11}$/.test(id) ||
      /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)[A-Za-z0-9_-]{11}/.test(id);
    if (id && !gecerli)
      hatalar.push(
        `content/sayfalar/videolar.json → videolar[${i + 1}].youtube: "${id}" bir YouTube video bağlantısı olarak tanınmadı.`,
      );
  });
}

/* ─── Makaleler ───────────────────────────────────────────────────────────── */

const TR = { ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u", â: "a", î: "i", û: "u" };
const slugOlustur = (m) =>
  m
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşüâîû]/g, (h) => TR[h] ?? h)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const makaleKlasoru = path.join(ICERIK, "makaleler");
const slugSahibi = new Map();
let yayindaSayisi = 0;
let oneCikanSayisi = 0;

const makaleDosyalari = fs.existsSync(makaleKlasoru)
  ? fs.readdirSync(makaleKlasoru).filter((f) => f.endsWith(".json")).sort()
  : [];

for (const dosya of makaleDosyalari) {
  const goreli = `makaleler/${dosya}`;
  const m = oku(goreli);
  if (!m) continue;
  const d = denetci(goreli);
  d.metin(m, "baslik", { enFazla: 120 });
  d.metin(m, "ozet", { enFazla: 320 });
  d.metin(m, "yazar");
  d.metin(m, "seoBaslik", { zorunlu: false, enFazla: 60 });
  d.metin(m, "seoAciklama", { zorunlu: false, enFazla: 160 });
  d.secim(m, "kapakRengi", SECENEKLER.kapakRenkleri);
  d.metinListesi(m, "etiketler", { zorunlu: false });

  if (!m.kategori) d.metin(m, "kategori");
  else if (kategoriKimlikleri.has(m.kategori)) kullanilanKategoriler.add(m.kategori);
  else if (kategoriAdlari.includes(m.kategori))
    uyarilar.push(
      `content/${goreli} → kategori: "${m.kategori}" kategori adıyla yazılmış (eski biçim). Makaleyi panelde açıp kaydedin; kategori kimliğine çevrilir.`,
    );
  else
    hatalar.push(
      `content/${goreli} → kategori: "${m.kategori}" kategorisi tanımlı değil (silinmiş olabilir). Ayarlar → Makale Kategorileri bölümünden ekleyin veya makalede başka bir kategori seçin.`,
    );

  if (!m.tarih || Number.isNaN(Date.parse(String(m.tarih).slice(0, 10))))
    hatalar.push(`content/${goreli} → tarih: geçerli bir yayın tarihi seçin.`);

  if (m.okumaSuresi !== undefined && m.okumaSuresi !== null && m.okumaSuresi !== "" &&
      !(Number.isInteger(Number(m.okumaSuresi)) && Number(m.okumaSuresi) > 0))
    hatalar.push(`content/${goreli} → okumaSuresi: pozitif bir tam sayı olmalı (veya boş bırakın).`);

  const dosyadan = dosya.replace(/\.json$/, "");
  const slug =
    (m.slug && String(m.slug).trim()) ||
    (/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(dosyadan) ? dosyadan : m.baslik ? slugOlustur(String(m.baslik)) : "");
  if (m.slug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(String(m.slug).trim()))
    hatalar.push(
      `content/${goreli} → slug: "${m.slug}" geçersiz. Yalnızca küçük harf (Türkçe karakter olmadan), rakam ve tire kullanın.`,
    );
  if (slug) {
    if (slugSahibi.has(slug))
      hatalar.push(
        `content/${goreli}: "${slug}" adresi "${slugSahibi.get(slug)}" makalesinde de kullanılıyor. Her makalenin adresi farklı olmalı.`,
      );
    slugSahibi.set(slug, goreli);
  }

  const bloklar = d.liste(m, "icerik", { enAz: 1 });
  bloklar.forEach((b, i) => {
    const db = denetci(`${goreli} → icerik[${i + 1}]`);
    const tur = b?.tur ?? b?.type;
    if (!SECENEKLER.blokTurleri.includes(tur)) {
      hatalar.push(`content/${goreli} → icerik[${i + 1}]: bilinmeyen içerik bloğu "${tur}".`);
      return;
    }
    if (["liste", "numarali"].includes(tur)) db.metinListesi(b, "maddeler", { enAz: 1 });
    else if (tur === "gorsel") {
      db.gorsel(b, "gorsel");
      db.metin(b, "aciklama");
    } else {
      db.metin(b, "metin");
      if (tur === "bilgiKutusu") db.secim(b, "stil", SECENEKLER.bilgiKutusuStilleri, { zorunlu: false });
    }
  });

  if (m.yayinda !== false) {
    yayindaSayisi++;
    if (m.oneCikan) oneCikanSayisi++;
  }
}

if (yayindaSayisi === 0) uyarilar.push("Yayında hiç makale yok; makaleler sayfası boş görünecek.");
if (oneCikanSayisi > 1)
  uyarilar.push(
    `${oneCikanSayisi} makale "Öne çıkan" olarak işaretli; yalnızca en yeni tarihli olan öne çıkarılır.`,
  );

/* ─── Metin içindeki [bağlantı](adres) yazımları güvenli mi? ──────────────── */

function metinleriTara(deger, yol) {
  if (typeof deger === "string") {
    const ac = (deger.match(/\[\[/g) || []).length;
    const kapa = (deger.match(/\]\]/g) || []).length;
    if (ac !== kapa)
      hatalar.push(`${yol}: renkli vurgu işareti kapanmamış ("${deger.slice(0, 60)}"). Panelde alanı açıp vurguyu yeniden seçin.`);
    if (((deger.replace(/\\\*/g, "").match(/\*\*/g) || []).length % 2) !== 0)
      hatalar.push(`${yol}: kalın yazı işareti (**) kapanmamış ("${deger.slice(0, 60)}").`);
    for (const [, yazi, adres] of deger.matchAll(/\[([^\]]*)\]\(\s*([^)\s]*)[^)]*\)/g)) {
      if (!GUVENLI_ADRES.test(adres))
        hatalar.push(
          `${yol}: "[${yazi}](${adres})" bağlantısının adresi geçersiz. Site içi adresler "/" ile, dış adresler "https://" ile başlamalıdır.`,
        );
    }
  } else if (Array.isArray(deger)) deger.forEach((x, i) => metinleriTara(x, `${yol}[${i + 1}]`));
  else if (deger && typeof deger === "object")
    for (const [k, v] of Object.entries(deger)) metinleriTara(v, `${yol} → ${k}`);
}
const tumIcerikDosyalari = (klasor) =>
  fs.readdirSync(klasor, { withFileTypes: true }).flatMap((g) =>
    g.isDirectory() ? tumIcerikDosyalari(path.join(klasor, g.name)) : g.name.endsWith(".json") ? [path.join(klasor, g.name)] : [],
  );
for (const dosya of tumIcerikDosyalari(ICERIK)) {
  try {
    metinleriTara(JSON.parse(fs.readFileSync(dosya, "utf8")), `content/${path.relative(ICERIK, dosya)}`);
  } catch (e) {
    const goreli = `content/${path.relative(ICERIK, dosya)}`;
    if (!hatalar.some((h) => h.startsWith(goreli)))
      hatalar.push(`${goreli}: dosya bozuk, JSON olarak okunamadı (${e.message}).`);
  }
}

/* ─── Yüklenen dosyalar ───────────────────────────────────────────────────── */

const YUKLEMELER = path.join(PUBLIC, "uploads");
const IZINLI_UZANTILAR = [".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"];
if (fs.existsSync(YUKLEMELER)) {
  const gez = (klasor) =>
    fs.readdirSync(klasor, { withFileTypes: true }).flatMap((g) =>
      g.isDirectory() ? gez(path.join(klasor, g.name)) : [path.join(klasor, g.name)],
    );
  for (const dosya of gez(YUKLEMELER)) {
    const ad = path.relative(PUBLIC, dosya);
    if (path.relative(YUKLEMELER, dosya) === ".htaccess") continue;
    if (path.basename(dosya).startsWith(".")) {
      hatalar.push(`public/${ad}: yükleme klasöründe sistem dosyası bulunmamalı; dosyayı silin.`);
      continue;
    }
    const uzanti = path.extname(dosya).toLowerCase();
    if (!IZINLI_UZANTILAR.includes(uzanti)) {
      hatalar.push(
        `public/${ad}: bu dosya türüne izin verilmiyor. Yalnızca JPG, PNG, WebP, GIF veya AVIF görseller yüklenebilir; dosyayı Medya bölümünden silin.`,
      );
      continue;
    }
    const boyut = fs.statSync(dosya).size;
    if (boyut > 5 * 1024 * 1024)
      hatalar.push(`public/${ad}: ${(boyut / 1048576).toFixed(1)} MB; görseller 5 MB'tan küçük olmalı.`);
    else if (boyut > 1.5 * 1024 * 1024)
      uyarilar.push(`public/${ad}: ${(boyut / 1048576).toFixed(1)} MB; sayfanın hızlı açılması için 1 MB altı önerilir.`);
  }
}

/* ─── Panel yapılandırması ile kod seçenekleri uyumlu mu? ───────────────── */

const configYolu = path.join(PUBLIC, "admin/config.yml");
if (fs.existsSync(configYolu)) {
  const config = fs.readFileSync(configYolu, "utf8");
  for (const [grup, liste] of Object.entries({
    ikonlar: SECENEKLER.ikonlar,
    kapakRenkleri: SECENEKLER.kapakRenkleri,
    kategoriRenkleri: SECENEKLER.kategoriRenkleri,
  })) {
    for (const deger of liste) {
      if (!config.includes(`value: ${deger}`) && !config.includes(`value: "${deger}"`))
        hatalar.push(`public/admin/config.yml: "${deger}" (${grup}) seçeneği panelde tanımlı değil.`);
    }
  }
  if (/^\s*local_backend\s*:/m.test(config))
    hatalar.push(
      "public/admin/config.yml: local_backend ayarı canlı yapılandırmada bulunmamalı (yalnızca lokal geliştirmede otomatik eklenir).",
    );
}

/* ─── Dosya şeması: her dosya yalnızca kendi tanımlı alanlarını içerebilir ── */
// Panelin yanlış dosyaya kaydetmesi gibi durumlarda bir dosyaya başka bir dosyanın
// alanları eklenebilir (ör. seo.json'a "kategoriler"). Dosyada zaten bulunan bilinmeyen
// alanlar da geçerli SAYILMAZ: her dosya config.yml'deki kendi tanımına göre denetlenir.
{
  const { configSemasi } = await import("./config-semasi.mjs");
  let sema = null;
  try {
    sema = configSemasi(path.join(PUBLIC, "admin/config.yml"));
  } catch (e) {
    hatalar.push(`public/admin/config.yml: dosya şeması okunamadı (${e.message}).`);
  }
  const yabanciAlanlar = (goreli, veri, alanlar) => {
    if (!veri || typeof veri !== "object" || Array.isArray(veri)) return;
    const yabanci = Object.keys(veri).filter((a) => !alanlar.includes(a));
    if (yabanci.length)
      hatalar.push(
        `${goreli}: bu dosyaya ait olmayan alan(lar) var: ${yabanci.join(", ")}. Muhtemelen yanlış dosyaya kaydedilmiş; bu alanları dosyadan kaldırın.`,
      );
  };
  if (sema) {
    for (const d of sema.dosyalar) {
      const tam = path.join(KOK, d.yol);
      if (!fs.existsSync(tam)) continue; // eksik dosya yukarıda ayrıca bildirilir
      try {
        yabanciAlanlar(d.yol, JSON.parse(fs.readFileSync(tam, "utf8")), d.alanlar);
      } catch {
        /* bozuk JSON yukarıda bildirilir */
      }
    }
    for (const k of sema.klasorler) {
      const klasor = path.join(KOK, k.klasor);
      if (!fs.existsSync(klasor)) continue;
      for (const f of fs.readdirSync(klasor).filter((x) => x.endsWith(".json"))) {
        try {
          yabanciAlanlar(`${k.klasor}/${f}`, JSON.parse(fs.readFileSync(path.join(klasor, f), "utf8")), k.alanlar);
        } catch {
          /* bozuk JSON yukarıda bildirilir */
        }
      }
    }
    // config.yml'de tanımı olmayan içerik dosyası da kabul edilmez.
    const tanimli = new Set(sema.dosyalar.map((d) => path.join(KOK, d.yol)));
    const klasorler = sema.klasorler.map((k) => path.join(KOK, k.klasor) + path.sep);
    for (const dosya of tumIcerikDosyalari(ICERIK)) {
      if (!tanimli.has(dosya) && !klasorler.some((k) => dosya.startsWith(k) && !dosya.slice(k.length).includes(path.sep)))
        hatalar.push(`content/${path.relative(ICERIK, dosya)}: panel yapılandırmasında tanımı olmayan içerik dosyası.`);
    }
  }
}

/* ─── Yönetim paneli dosyaları ─────────────────────────────────────────── */

{
  const decap = path.join(PUBLIC, "admin/decap/decap-cms.js");
  const yamalar = await import("./decap-yamalar.mjs");
  if (!fs.existsSync(decap)) hatalar.push("public/admin/decap/decap-cms.js bulunamadı (pnpm cms:decap-guncelle).");
  else if (!fs.readFileSync(decap, "utf8").startsWith(yamalar.YAMA_ISARETI))
    hatalar.push(
      "public/admin/decap/decap-cms.js: panel düzeltmeleri uygulanmamış (kaydetme durumu hatası geri gelir). `node scripts/decap-yamalar.mjs` çalıştırın.",
    );
  const ikonlar = path.join(PUBLIC, "admin/ikonlar.js");
  const ikonMetni = fs.existsSync(ikonlar) ? fs.readFileSync(ikonlar, "utf8") : "";
  for (const ikon of SECENEKLER.ikonlar)
    if (!ikonMetni.includes(`"${ikon}":`))
      uyarilar.push(`public/admin/ikonlar.js: "${ikon}" ikonunun önizlemesi yok (pnpm cms:ikonlar).`);
}

/* ─── Güvenlik yapılandırması (kaynak) ─────────────────────────────────── */
// Aynı denetim derlenmiş çıktı (out/) için scripts/yayin-dogrula.mjs'te de yapılır.
const guvenlik = await import("./guvenlik-kurallari.mjs");
for (const h of guvenlik.denetle(PUBLIC, "public")) hatalar.push(h);

/* ─── Panel içerik API'sinin şeması (public/cms-api/_lib/sema.json) ─────── */
// Sunucu, kaydedilecek içeriği config.yml'den üretilen bu şemaya göre doğrular.
// config.yml değişip şema yenilenmezse sunucu ile panel farklı kurallar uygular.
{
  const { semaUret } = await import("./cms-sema.mjs");
  const semaDosyasi = path.join(PUBLIC, "cms-api/_lib/sema.json");
  const mevcut = fs.existsSync(semaDosyasi) ? fs.readFileSync(semaDosyasi, "utf8") : "";
  if (mevcut !== semaUret())
    hatalar.push("public/cms-api/_lib/sema.json güncel değil (config.yml veya src/lib/secenekler.json değişmiş). `pnpm cms:sema` çalıştırın.");
}

/* ─── Sonuç ───────────────────────────────────────────────────────────────── */

for (const u of uyarilar) console.warn(`⚠  ${u}`);
if (hatalar.length) {
  console.error(`\n✖ İçerik doğrulaması başarısız: ${hatalar.length} hata bulundu.\n`);
  for (const h of hatalar) console.error(`  • ${h}`);
  console.error(
    "\nHatalar düzeltilene kadar site yayınlanmaz; canlı site önceki hâliyle çalışmaya devam eder.\n",
  );
  process.exit(1);
}
console.log(
  `✓ İçerik doğrulandı: ${makaleDosyalari.length} makale (${yayindaSayisi} yayında), ${kategoriAdlari.length} kategori (${kullanilanKategoriler.size} kategoride makale var).`,
);
