/**
 * content/ klasöründeki JSON dosyalarının tipleri.
 * Alan adları Decap CMS yapılandırmasıyla (public/admin/config.yml) birebir aynıdır.
 */
import type secenekler from "./secenekler.json";

export type IkonAdi = (typeof secenekler.ikonlar)[number];
export type VurguRengi = "navy" | "gold";
export type KapakRengi = (typeof secenekler.kapakRenkleri)[number];
export type KategoriRengi = (typeof secenekler.kategoriRenkleri)[number];
export type BilgiKutusuStili = "info" | "warning" | "success" | "tip";

export interface Buton {
  metin: string;
  baglanti: string;
}

/* ─── Ayarlar ─────────────────────────────────────────────────────────────── */

export interface Istatistik {
  deger: string;
  anaSayfaEtiketi: string;
  hakkimizdaEtiketi: string;
  /** Hakkımızda bölümündeki sırası; boşsa listedeki sıra kullanılır. */
  hakkimizdaSirasi?: number;
}

export interface GenelAyarlar {
  markaAdi: string;
  markaAltBasligi: string;
  kurumAdi: string;
  ticariUnvan: string;
  logo: string;
  logoAciklamasi: string;
  uyelikRozeti: string;
  istatistikler: Istatistik[];
}

export interface IletisimAyarlari {
  telefon: string;
  whatsapp?: string;
  eposta: string;
  adres: string;
  katDaire?: string;
  ilce: string;
  il: string;
  calismaSaatleri: string;
}

/** İletişim bilgilerinden türetilen, her yerde ortak kullanılan değerler. */
export interface IletisimBilgileri extends IletisimAyarlari {
  telefonBaglantisi: string;
  telefonUluslararasi: string;
  whatsappBaglantisi: string;
  adresSatir1: string;
  adresSatir2: string;
  acikAdres: string;
  haritaSorgusu: string;
  yolTarifiBaglantisi: string;
  haritaAramaBaglantisi: string;
  haritaGomuluBaglanti: string;
}

export interface MenuAyarlari {
  ustMenu: {
    anaSayfa: string;
    hizmetler: string;
    mevzuat: string;
    makaleler: string;
    hakkimizda: string;
    iletisim: string;
    butonMetni: string;
    butonBaglantisi: string;
  };
  altBilgi: {
    aciklama: string;
    hizmetlerBasligi: string;
    mevzuatBasligi: string;
    iletisimBasligi: string;
    mevzuatBaglantilari: { etiket: string; baglanti: string }[];
    yolTarifiMetni: string;
    whatsappButonu: string;
    telifMetni: string;
  };
}

export interface Kategori {
  /** Değişmeyen kimlik. Makaleler kategoriye bu kimlikle bağlanır; ad değişse de bağ kopmaz. */
  id: string;
  ad: string;
  renk: KategoriRengi;
}

export interface SayfaSeo {
  baslik: string;
  aciklama: string;
  anahtarKelimeler: string[];
}

export interface SeoAyarlari {
  varsayilanBaslik: string;
  varsayilanAciklama: string;
  anahtarKelimeler: string[];
  paylasimAciklamasi: string;
  paylasimGorseli: string;
  kurumAciklamasi: string;
  alternatifAdlar: string[];
  uzmanlikAlanlari: string[];
  sayfalar: {
    hizmetler: SayfaSeo;
    mevzuat: SayfaSeo;
    hakkimizda: SayfaSeo;
    iletisim: SayfaSeo;
    makaleler: SayfaSeo;
  };
  makaleEkAnahtarKelimeleri: string[];
}

/* ─── Sayfalar ────────────────────────────────────────────────────────────── */

export interface AnaSayfa {
  baslik: string;
  aciklama: string;
  birincilButon: Buton;
  ikincilButon: Buton;
  guvenRozetleri: string[];
}

export interface Hizmet {
  baslik: string;
  kisaAd?: string;
  aciklama: string;
  ikon: IkonAdi;
  renk: VurguRengi;
}

export interface HizmetlerSayfasi {
  rozet: string;
  baslik: string;
  aciklama: string;
  kartButonMetni: string;
  kartButonBaglantisi: string;
  hizmetler: Hizmet[];
  altBolum: {
    ustBaslik: string;
    metin: string;
    butonMetni: string;
    butonBaglantisi: string;
  };
}

export interface Tesvik {
  baslik: string;
  aciklama: string;
  rozet: string;
}

export interface Kanun {
  kanunNo: string;
  kanunAdi: string;
  rozet: string;
  renk: VurguRengi;
  aciklama: string;
  tesvikler: Tesvik[];
  butonMetni: string;
}

export interface MevzuatSayfasi {
  rozet: string;
  baslik: string;
  aciklama: string;
  tesvikListesiBasligi: string;
  kanunlar: Kanun[];
  butonBaglantisi: string;
  hatirlatma: { baslik: string; metin: string };
}

export interface HakkimizdaSayfasi {
  rozet: string;
  baslik: string;
  aciklama: string;
  sertifikaBasligi: string;
  firmaOzeti: {
    ustBaslik: string;
    baslik: string;
    metin: string;
    butonMetni: string;
    butonBaglantisi: string;
    rozetler: { metin: string; ikon: IkonAdi }[];
  };
}

export interface EkipUyesi {
  ad: string;
  unvanOneki?: string;
  unvan: string;
  foto: string;
  fotoAciklamasi: string;
  vurguRengi: VurguRengi;
  biyografi: string[];
  sertifikalar?: string[];
  anaSayfadaGoster?: boolean;
  anaSayfaFotoOrani?: string;
  kurucu?: boolean;
  yapisalVeri?: { ad?: string; unvan?: string };
}

export interface EkipSayfasi {
  uyeler: EkipUyesi[];
}

export interface NedenBizSayfasi {
  rozet: string;
  baslik: string;
  aciklama: string;
  uzmanlikKarti: {
    baslik: string;
    aciklama: string;
    maddeler: string[];
    butonMetni: string;
    butonBaglantisi: string;
  };
  kartlar: { baslik: string; aciklama: string; ikon: IkonAdi; renk: VurguRengi }[];
  altBanner: {
    ustBaslik: string;
    metin: string;
    butonMetni: string;
    butonBaglantisi: string;
  };
}

export interface IletisimSayfasi {
  rozet: string;
  baslik: string;
  aciklama: string;
  form: {
    baslik: string;
    konular: string[];
    gonderButonu: string;
    basariBasligi: string;
    basariMetni: string;
    yeniMesajButonu: string;
    telefonOnMetni: string;
  };
  whatsappKartMetni: string;
  yolTarifiButonu: string;
}

export interface MakalelerSayfasi {
  rozet: string;
  baslik: string;
  aciklama: string;
  danismaKutusu: {
    baslik: string;
    metin: string;
    butonMetni: string;
    butonBaglantisi: string;
    altNot: string;
  };
  altBanner: {
    ustBaslik: string;
    baslik: string;
    altBaslik: string;
    birincilButon: Buton;
    ikincilButon: Buton;
  };
}

export interface Video {
  youtube: string;
  baslik: string;
  kurum?: string;
  aciklama?: string;
  etiket?: string;
}

/** Yükleyicinin döndürdüğü, YouTube kimliği çözülmüş video. */
export interface CozulmusVideo extends Video {
  videoId: string;
}

/* ─── Makaleler ───────────────────────────────────────────────────────────── */

export type MakaleBlok =
  | { tur: "paragraf"; metin: string }
  | { tur: "baslik2"; metin: string }
  | { tur: "baslik3"; metin: string }
  | { tur: "liste"; maddeler: string[] }
  | { tur: "numarali"; maddeler: string[] }
  | { tur: "bilgiKutusu"; metin: string; stil?: BilgiKutusuStili }
  | { tur: "alinti"; metin: string }
  | { tur: "gorsel"; gorsel: string; aciklama?: string; altYazi?: string }
  | { tur: "zenginMetin"; metin: string };

/** zenginMetin blokları çözüldükten sonra sayfada kalan blok türleri. */
export type CozulmusBlok = Exclude<MakaleBlok, { tur: "zenginMetin" }>;

export interface MakaleKaydi {
  baslik: string;
  slug?: string;
  ozet: string;
  /** Kategori kimliği (Ayarlar → Makale Kategorileri). */
  kategori: string;
  tarih: string;
  yazar: string;
  okumaSuresi?: number;
  etiketler?: string[];
  oneCikan?: boolean;
  yayinda?: boolean;
  kapakRengi: KapakRengi;
  seoBaslik?: string;
  seoAciklama?: string;
  icerik: MakaleBlok[];
}

/** Sayfalarda kullanılan, eksik alanları tamamlanmış makale. */
export interface Makale {
  slug: string;
  baslik: string;
  ozet: string;
  /** Kategorinin değişmeyen kimliği (filtre adresinde kullanılır). */
  kategoriId: string;
  /** Kategorinin sitede görünen adı. */
  kategori: string;
  tarihISO: string;
  tarih: string;
  yazar: string;
  okumaSuresi: number;
  etiketler: string[];
  oneCikan: boolean;
  kapakRengi: KapakRengi;
  seoBaslik?: string;
  seoAciklama?: string;
  icerik: CozulmusBlok[];
}
