import type { Metadata } from "next";
import { seoAyarlari } from "./icerik";
import type { SeoAyarlari } from "./icerik-turleri";

/** Alt sayfaların SEO bilgilerini panelden (Ayarlar → SEO) okur. */
export function sayfaMetadata(
  sayfa: keyof SeoAyarlari["sayfalar"],
  yol: string,
): Metadata {
  const s = seoAyarlari().sayfalar[sayfa];
  return {
    title: s.baslik,
    description: s.aciklama,
    keywords: s.anahtarKelimeler,
    alternates: { canonical: yol },
  };
}
