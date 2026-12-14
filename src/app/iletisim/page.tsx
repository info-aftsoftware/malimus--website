import type { Metadata } from "next";
import Contact from "@/components/Contact";
import { genelAyarlar, iletisimBilgileri, iletisimSayfasi } from "@/lib/icerik";
import { sayfaMetadata } from "@/lib/sayfa-seo";

export function generateMetadata(): Metadata {
  return sayfaMetadata("iletisim", "/iletisim");
}

export default function IletisimPage() {
  return (
    <main className="min-h-screen bg-white pt-24">
      <Contact
        headingLevel="h1"
        icerik={iletisimSayfasi()}
        iletisim={iletisimBilgileri()}
        ticariUnvan={genelAyarlar().ticariUnvan}
      />
    </main>
  );
}
