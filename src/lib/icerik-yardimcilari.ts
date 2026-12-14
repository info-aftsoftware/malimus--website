/**
 * İçerikten türetilen değerler için saf yardımcı fonksiyonlar.
 * Hem sunucu hem tarayıcı tarafında güvenle kullanılabilir (fs kullanmaz).
 */
import type { IletisimAyarlari, IletisimBilgileri } from "./icerik-turleri";

const AYLAR = [
  "Ocak",
  "Şubat",
  "Mart",
  "Nisan",
  "Mayıs",
  "Haziran",
  "Temmuz",
  "Ağustos",
  "Eylül",
  "Ekim",
  "Kasım",
  "Aralık",
];

/** "2025-03-12" → "12 Mart 2025" */
export function turkceTarih(iso: string): string {
  const [yil, ay, gun] = iso.slice(0, 10).split("-").map(Number);
  return `${gun} ${AYLAR[ay - 1]} ${yil}`;
}

const rakamlar = (s: string) => s.replace(/\D/g, "");

/** "0 533 613 3485" → "tel:05336133485" */
export function telefonBaglantisi(telefon: string): string {
  const temiz = telefon.trim();
  return `tel:${temiz.startsWith("+") ? "+" : ""}${rakamlar(temiz)}`;
}

/** "0 533 613 3485" → "+90 533 613 3485" (yapısal veri için) */
export function uluslararasiTelefon(telefon: string): string {
  const temiz = telefon.trim().replace(/\s+/g, " ");
  if (temiz.startsWith("+")) return temiz;
  if (temiz.startsWith("0")) return `+90 ${temiz.slice(1).trim()}`;
  return `+90 ${temiz}`;
}

/** "0 533 613 3485" → "https://wa.me/905336133485" */
export function whatsappBaglantisi(numara: string): string {
  let d = rakamlar(numara);
  if (d.startsWith("00")) d = d.slice(2);
  else if (d.startsWith("0")) d = `90${d.slice(1)}`;
  else if (d.length === 10) d = `90${d}`;
  return `https://wa.me/${d}`;
}

export function iletisimBilgileriniTuret(a: IletisimAyarlari): IletisimBilgileri {
  const haritaSorgusu = `${a.adres}, ${a.ilce}, ${a.il}`;
  const q = encodeURIComponent(haritaSorgusu);
  return {
    ...a,
    telefonBaglantisi: telefonBaglantisi(a.telefon),
    telefonUluslararasi: uluslararasiTelefon(a.telefon),
    whatsappBaglantisi: whatsappBaglantisi(a.whatsapp?.trim() || a.telefon),
    adresSatir1: `${a.adres},`,
    adresSatir2: a.katDaire
      ? `${a.katDaire}, ${a.ilce} / ${a.il}`
      : `${a.ilce} / ${a.il}`,
    acikAdres: a.katDaire ? `${a.adres}, ${a.katDaire}` : a.adres,
    haritaSorgusu,
    yolTarifiBaglantisi: `https://www.google.com/maps/dir/?api=1&destination=${q}`,
    haritaAramaBaglantisi: `https://www.google.com/maps/search/?api=1&query=${q}`,
    haritaGomuluBaglanti: `https://maps.google.com/maps?q=${q}&hl=tr&z=16&output=embed`,
  };
}

/** YouTube bağlantısından veya doğrudan girilen koddan 11 haneli video kimliğini çıkarır. */
export function youtubeKimligi(deger: string): string | null {
  const v = deger.trim();
  if (/^[A-Za-z0-9_-]{11}$/.test(v)) return v;
  const kalip =
    /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/|v\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/;
  const m = v.match(kalip);
  return m ? m[1] : null;
}

const TR_HARF: Record<string, string> = {
  ç: "c",
  ğ: "g",
  ı: "i",
  i: "i",
  ö: "o",
  ş: "s",
  ü: "u",
  â: "a",
  î: "i",
  û: "u",
};

/** Türkçe karakterleri dönüştürerek URL uyumlu kısa ad üretir. */
export function slugOlustur(metin: string): string {
  return metin
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşüâîû]/g, (h) => TR_HARF[h] ?? h)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** Yalnızca güvenli bağlantı türlerine izin verir; diğerlerini etkisizleştirir. */
export function guvenliBaglanti(url: string | undefined): string {
  const u = (url ?? "").trim();
  // "/" ile başlayan site içi adres (ama "//" veya "/\\" ile başlayan başka site adresi değil)
  if (/^(\/(?![/\\])|#|https?:\/\/|mailto:|tel:)/i.test(u)) return u;
  return "#";
}

export function disBaglantiMi(url: string): boolean {
  return /^https?:\/\//i.test(url);
}
