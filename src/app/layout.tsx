import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["300", "400", "500", "600", "700", "800", "900"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://argeteknoparkmalimusavirlik.com"),
  title: {
    default:
      "Ar-Ge & Teknokent Mali Müşavirlik | Teknoloji Firmalarının Mali Danışmanı",
    template: "%s | Ar-Ge & Teknokent Mali Müşavirlik",
  },
  description:
    "Teknopark mali müşavir, teknokent muhasebeci ve TEKMER firmalarına özel danışmanlık. 4691 ve 5746 Sayılı Kanunlar kapsamında vergi teşvikleri, SGK avantajları, hibe ve destek programları (TÜBİTAK, KOSGEB, IPARD) için uzman mali müşavirlik hizmetleri.",
  keywords: [
    "teknopark mali müşavir",
    "teknokent mali müşavir",
    "teknokent muhasebeci",
    "teknopark muhasebeci",
    "teknopark",
    "teknokent",
    "tekmer",
    "tekmer mali müşavir",
    "ar-ge mali müşavir",
    "ar-ge muhasebeci",
    "hibe",
    "hibe danışmanlığı",
    "hibe programları",
    "destek",
    "devlet destekleri",
    "ar-ge destekleri",
    "kosgeb destekleri",
    "tübitak destekleri",
    "ipard destekleri",
    "tarım destekleri",
    "ar-ge vergi teşviki",
    "4691 sayılı kanun",
    "5746 sayılı kanun",
    "teknokent vergi istisnası",
    "ar-ge merkezi danışmanlık",
    "tasarım merkezi teşvik",
    "teknoparklar muhasebe",
    "sgk ar-ge desteği",
    "tubitak mali rapor",
    "antalya teknopark mali müşavir",
    "antalya teknokent muhasebeci",
  ],
  authors: [{ name: "Ar-Ge & Teknokent Mali Müşavirlik" }],
  creator: "Ar-Ge & Teknokent Mali Müşavirlik",
  manifest: "/site.webmanifest",
  openGraph: {
    type: "website",
    locale: "tr_TR",
    title: "Ar-Ge & Teknokent Mali Müşavirlik",
    description:
      "Teknoloji firmalarının güvenilir mali ortağı. 4691 ve 5746 Sayılı Kanunlar kapsamında uzman danışmanlık.",
    siteName: "Ar-Ge & Teknokent Mali Müşavirlik",
    images: ["/logo.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ar-Ge & Teknokent Mali Müşavirlik",
    description:
      "Teknoloji firmalarının güvenilir mali ortağı. 4691 ve 5746 Sayılı Kanunlar kapsamında uzman danışmanlık.",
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

const ORGANIZATION_JSONLD = {
  "@context": "https://schema.org",
  "@type": ["Organization", "AccountingService", "LocalBusiness"],
  name: "Ar-Ge & Teknokent Mali Müşavirlik",
  alternateName: [
    "Teknopark Mali Müşavirlik",
    "Teknokent Muhasebeci",
    "Antalya Teknopark Mali Müşavir",
  ],
  url: "https://argeteknoparkmalimusavirlik.com",
  logo: "https://argeteknoparkmalimusavirlik.com/logo.png",
  image: "https://argeteknoparkmalimusavirlik.com/logo.png",
  description:
    "Teknopark, teknokent, TEKMER, Ar-Ge ve tasarım merkezi firmalarına yönelik mali müşavirlik, vergi teşviki, hibe ve destek danışmanlığı.",
  founder: {
    "@type": "Person",
    name: "Saadet Durukan",
    jobTitle: "Serbest Muhasebeci Mali Müşavir (SMMM)",
  },
  areaServed: { "@type": "Country", name: "Türkiye" },
  address: {
    "@type": "PostalAddress",
    streetAddress:
      "Öğretmen Evleri Mah. 922 Sokak No:10, Duran Plaza Kat 2 Daire 12",
    addressLocality: "Konyaaltı",
    addressRegion: "Antalya",
    addressCountry: "TR",
  },
  telephone: "+90 533 613 3485",
  email: "info@teknomusavir.com",
  knowsAbout: [
    "Teknopark mali müşavirlik",
    "Teknokent muhasebeci",
    "TEKMER danışmanlığı",
    "4691 sayılı kanun",
    "5746 sayılı kanun",
    "Ar-Ge vergi istisnası",
    "Tasarım merkezi teşvikleri",
    "TÜBİTAK hibe ve destekleri",
    "KOSGEB destekleri",
    "IPARD ve TKDK destekleri",
    "Tarım destekleri",
    "Hibe danışmanlığı",
  ],
  sameAs: ["https://argeteknoparkmalimusavirlik.com"],
};

const WEBSITE_JSONLD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Ar-Ge & Teknokent Mali Müşavirlik",
  url: "https://argeteknoparkmalimusavirlik.com",
  inLanguage: "tr-TR",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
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
            __html: JSON.stringify(ORGANIZATION_JSONLD),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(WEBSITE_JSONLD),
          }}
        />
      </head>
      <body
        className={`${inter.className} antialiased bg-white text-slate-900 selection:bg-navy-100 selection:text-navy-800`}
      >
        <Navbar />
        {children}
        <Footer />
      </body>
    </html>
  );
}
