/**
 * İçerik yükleyici — yalnızca sunucu tarafında (derleme sırasında) çalışır.
 *
 * Tüm site metinleri content/ klasöründeki JSON dosyalarından okunur.
 * Bu dosyalar Decap CMS yönetim panelinden (/admin) düzenlenir.
 * Geliştirme modunda her istekte dosyalar yeniden okunur; böylece panelde
 * yapılan değişiklik sayfa yenilendiğinde görünür.
 */
import fs from "node:fs";
import path from "node:path";
import type {
  AnaSayfa,
  CozulmusBlok,
  CozulmusVideo,
  EkipSayfasi,
  GenelAyarlar,
  HakkimizdaSayfasi,
  HizmetlerSayfasi,
  IletisimAyarlari,
  IletisimBilgileri,
  IletisimSayfasi,
  Kategori,
  Makale,
  MakaleKaydi,
  MakalelerSayfasi,
  MenuAyarlari,
  MevzuatSayfasi,
  NedenBizSayfasi,
  SeoAyarlari,
  Video,
} from "./icerik-turleri";
import {
  iletisimBilgileriniTuret,
  slugOlustur,
  turkceTarih,
  youtubeKimligi,
} from "./icerik-yardimcilari";
import { zenginMetniCoz } from "./zengin-metin";

const ICERIK_KLASORU = path.join(process.cwd(), "content");
const URETIM = process.env.NODE_ENV === "production";
const onbellek = new Map<string, unknown>();

function jsonOku<T>(goreliYol: string): T {
  if (URETIM && onbellek.has(goreliYol)) return onbellek.get(goreliYol) as T;
  const tamYol = path.join(ICERIK_KLASORU, goreliYol);
  let veri: T;
  try {
    veri = JSON.parse(fs.readFileSync(tamYol, "utf8")) as T;
  } catch (hata) {
    throw new Error(
      `İçerik dosyası okunamadı: content/${goreliYol} — ${(hata as Error).message}`,
    );
  }
  if (URETIM) onbellek.set(goreliYol, veri);
  return veri;
}

/* ─── Ayarlar ─────────────────────────────────────────────────────────────── */

export const genelAyarlar = () => jsonOku<GenelAyarlar>("ayarlar/genel.json");
export const menuAyarlari = () => jsonOku<MenuAyarlari>("ayarlar/menu.json");
export const seoAyarlari = () => jsonOku<SeoAyarlari>("ayarlar/seo.json");
export const kategoriler = () =>
  jsonOku<{ kategoriler: Kategori[] }>("ayarlar/kategoriler.json").kategoriler;

export function iletisimBilgileri(): IletisimBilgileri {
  return iletisimBilgileriniTuret(jsonOku<IletisimAyarlari>("ayarlar/iletisim.json"));
}

/* ─── Sayfalar ────────────────────────────────────────────────────────────── */

export const anaSayfa = () => jsonOku<AnaSayfa>("sayfalar/anasayfa.json");
export const hizmetlerSayfasi = () => jsonOku<HizmetlerSayfasi>("sayfalar/hizmetler.json");
export const mevzuatSayfasi = () => jsonOku<MevzuatSayfasi>("sayfalar/mevzuat.json");
export const hakkimizdaSayfasi = () => jsonOku<HakkimizdaSayfasi>("sayfalar/hakkimizda.json");
export const ekip = () => jsonOku<EkipSayfasi>("sayfalar/ekip.json").uyeler;
export const nedenBizSayfasi = () => jsonOku<NedenBizSayfasi>("sayfalar/neden-biz.json");
export const iletisimSayfasi = () => jsonOku<IletisimSayfasi>("sayfalar/iletisim.json");
export const makalelerSayfasi = () => jsonOku<MakalelerSayfasi>("sayfalar/makaleler.json");

export function videolar(): CozulmusVideo[] {
  const { videolar: liste } = jsonOku<{ videolar?: Video[] }>("sayfalar/videolar.json");
  return (liste ?? []).flatMap((v) => {
    const videoId = youtubeKimligi(v.youtube ?? "");
    return videoId ? [{ ...v, videoId }] : [];
  });
}

/* ─── Makaleler ───────────────────────────────────────────────────────────── */

function okumaSuresiHesapla(bloklar: CozulmusBlok[]): number {
  const metin = bloklar
    .map((b) => ("metin" in b ? b.metin : "maddeler" in b ? b.maddeler.join(" ") : ""))
    .join(" ");
  const kelime = metin.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(kelime / 200));
}

function bloklariCoz(kayit: MakaleKaydi): CozulmusBlok[] {
  return (kayit.icerik ?? []).flatMap((b) =>
    b.tur === "zenginMetin" ? zenginMetniCoz(b.metin ?? "") : [b],
  );
}

const SLUG_KALIBI = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * Makalenin adresi: açıkça yazılmış "slug" alanı; yoksa dosya adı (panel dosyayı
 * ilk kayıtta başlıktan adlandırır ve sonra değiştirmez, böylece başlık
 * düzenlense de adres sabit kalır); o da uygun değilse başlıktan üretilir.
 */
function makaleAdresi(kayit: MakaleKaydi, dosyaAdi: string): string {
  const acik = kayit.slug?.trim();
  if (acik) return acik;
  const dosyadan = dosyaAdi.replace(/\.json$/, "");
  return SLUG_KALIBI.test(dosyadan) ? dosyadan : slugOlustur(kayit.baslik);
}

/**
 * Makaledeki kategori kimliğini kategori listesinde bulur. Eski içeriklerle uyum
 * için kategori adı yazılmışsa ada göre de eşleştirilir. Bulunamazsa derleme durur
 * (içerik doğrulayıcı aynı hatayı yayın öncesinde Türkçe olarak bildirir).
 */
function kategoriyiBul(deger: string, dosyaAdi: string): Kategori {
  const liste = kategoriler();
  const k = liste.find((x) => x.id === deger) ?? liste.find((x) => x.ad === deger);
  if (!k) {
    throw new Error(
      `content/makaleler/${dosyaAdi}: "${deger}" kategorisi Ayarlar → Makale Kategorileri listesinde yok.`,
    );
  }
  return k;
}

function makaleyiHazirla(kayit: MakaleKaydi, dosyaAdi: string): Makale {
  const icerik = bloklariCoz(kayit);
  const kategori = kategoriyiBul(kayit.kategori, dosyaAdi);
  return {
    slug: makaleAdresi(kayit, dosyaAdi),
    baslik: kayit.baslik,
    ozet: kayit.ozet,
    kategoriId: kategori.id,
    kategori: kategori.ad,
    tarihISO: kayit.tarih.slice(0, 10),
    tarih: turkceTarih(kayit.tarih),
    yazar: kayit.yazar,
    okumaSuresi:
      typeof kayit.okumaSuresi === "number" && kayit.okumaSuresi > 0
        ? kayit.okumaSuresi
        : okumaSuresiHesapla(icerik),
    etiketler: kayit.etiketler ?? [],
    oneCikan: Boolean(kayit.oneCikan),
    kapakRengi: kayit.kapakRengi,
    seoBaslik: kayit.seoBaslik?.trim() || undefined,
    seoAciklama: kayit.seoAciklama?.trim() || undefined,
    icerik,
  };
}

/** Yayındaki tüm makaleler, en yeni tarihli en üstte olacak şekilde. */
export function makaleler(): Makale[] {
  const anahtar = "__makaleler";
  if (URETIM && onbellek.has(anahtar)) return onbellek.get(anahtar) as Makale[];

  const klasor = path.join(ICERIK_KLASORU, "makaleler");
  const dosyalar = fs.existsSync(klasor)
    ? fs.readdirSync(klasor).filter((d) => d.endsWith(".json")).sort()
    : [];

  const liste = dosyalar
    .map((d) => ({ dosya: d, kayit: jsonOku<MakaleKaydi>(path.join("makaleler", d)) }))
    .filter(({ kayit }) => kayit.yayinda !== false)
    .map(({ dosya, kayit }) => makaleyiHazirla(kayit, dosya))
    .sort((a, b) =>
      a.tarihISO === b.tarihISO
        ? a.slug.localeCompare(b.slug)
        : b.tarihISO.localeCompare(a.tarihISO),
    );

  if (URETIM) onbellek.set(anahtar, liste);
  return liste;
}

export const makaleBul = (slug: string) => makaleler().find((m) => m.slug === slug);

/** Ziyaretçiye gösterilecek kategoriler: en az bir yayında makalesi olanlar, makale sayısıyla. */
export function kullanilanKategoriler(): (Kategori & { sayi: number })[] {
  const liste = makaleler();
  return kategoriler()
    .map((k) => ({ ...k, sayi: liste.filter((m) => m.kategoriId === k.id).length }))
    .filter((k) => k.sayi > 0);
}

/** Öne çıkan makale: işaretlenenlerin en yenisi. */
export const oneCikanMakale = () => makaleler().find((m) => m.oneCikan);
