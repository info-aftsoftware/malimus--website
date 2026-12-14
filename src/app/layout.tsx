import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import {
  ekip,
  genelAyarlar,
  hizmetlerSayfasi,
  iletisimBilgileri,
  menuAyarlari,
  seoAyarlari,
} from "@/lib/icerik";
import { SITE_URL, jsonLd, mutlakUrl } from "@/lib/site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export function generateMetadata(): Metadata {
  const genel = genelAyarlar();
  const seo = seoAyarlari();
  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: seo.varsayilanBaslik,
      template: `%s | ${genel.kurumAdi}`,
    },
    description: seo.varsayilanAciklama,
    keywords: seo.anahtarKelimeler,
    authors: [{ name: genel.kurumAdi }],
    creator: genel.kurumAdi,
    manifest: "/site.webmanifest",
    openGraph: {
      type: "website",
      locale: "tr_TR",
      title: genel.kurumAdi,
      description: seo.paylasimAciklamasi,
      siteName: genel.kurumAdi,
      images: [seo.paylasimGorseli || genel.logo],
    },
    twitter: {
      card: "summary_large_image",
      title: genel.kurumAdi,
      description: seo.paylasimAciklamasi,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    alternates: {
      canonical: "/",
    },
  };
}

function organizationJsonLd() {
  const genel = genelAyarlar();
  const seo = seoAyarlari();
  const iletisim = iletisimBilgileri();
  const logo = mutlakUrl(genel.logo);
  return {
    "@context": "https://schema.org",
    "@type": ["Organization", "AccountingService", "LocalBusiness"],
    name: genel.kurumAdi,
    legalName: genel.ticariUnvan,
    hasMap: iletisim.haritaAramaBaglantisi,
    alternateName: seo.alternatifAdlar,
    url: SITE_URL,
    logo,
    image: logo,
    description: seo.kurumAciklamasi,
    founder: ekip()
      .filter((u) => u.kurucu)
      .map((u) => ({
        "@type": "Person",
        name: u.yapisalVeri?.ad || u.ad,
        jobTitle: u.yapisalVeri?.unvan || u.unvan,
      })),
    areaServed: { "@type": "Country", name: "Türkiye" },
    address: {
      "@type": "PostalAddress",
      streetAddress: iletisim.acikAdres,
      addressLocality: iletisim.ilce,
      addressRegion: iletisim.il,
      addressCountry: "TR",
    },
    telephone: iletisim.telefonUluslararasi,
    email: iletisim.eposta,
    knowsAbout: seo.uzmanlikAlanlari,
    sameAs: [SITE_URL],
  };
}

function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: genelAyarlar().kurumAdi,
    url: SITE_URL,
    inLanguage: "tr-TR",
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const genel = genelAyarlar();
  const menu = menuAyarlari();
  const iletisim = iletisimBilgileri();
  const hizmetBaglantilari = hizmetlerSayfasi().hizmetler.map((h, i) => ({
    etiket: h.kisaAd?.trim() || h.baslik,
    baglanti: `/hizmetler/#hizmet-${i + 1}`, // Services.tsx kart kimliği
  }));

  return (
    <html lang="tr" className={`${inter.variable} scroll-smooth`}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="manifest" href="/site.webmanifest" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd(organizationJsonLd()),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: jsonLd(websiteJsonLd()),
          }}
        />
      </head>
      <body
        className={`${inter.className} antialiased bg-white text-slate-900 selection:bg-navy-100 selection:text-navy-800`}
      >
        <Navbar
          genel={genel}
          ustMenu={menu.ustMenu}
          telefon={iletisim.telefon}
          telefonBaglantisi={iletisim.telefonBaglantisi}
        />
        {children}
        <Footer
          genel={genel}
          iletisim={iletisim}
          altBilgi={menu.altBilgi}
          hizmetBaglantilari={hizmetBaglantilari}
        />
      </body>
    </html>
  );
}
