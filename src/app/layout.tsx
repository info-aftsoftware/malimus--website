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
    "4691 ve 5746 Sayılı Kanunlar kapsamında teknokent, Ar-Ge ve tasarım merkezi firmalarına özel vergi teşvikleri, SGK avantajları ve mali müşavirlik hizmetleri.",
  keywords: [
    "teknokent mali müşavir",
    "ar-ge vergi teşviki",
    "4691 sayılı kanun",
    "5746 sayılı kanun",
    "teknokent vergi istisnası",
    "ar-ge merkezi danışmanlık",
    "tasarım merkezi teşvik",
    "teknoparklar muhasebe",
    "sgk ar-ge desteği",
    "tubitak mali rapor",
  ],
  authors: [{ name: "Ar-Ge & Teknokent Mali Müşavirlik" }],
  creator: "Ar-Ge & Teknokent Mali Müşavirlik",
  manifest: "/site.webmanifest",
  icons: {
    icon: "/favicon.svg",
    apple: "/logo.png",
  },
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
  verification: {
    google: "your-google-verification-code",
  },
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
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="manifest" href="/site.webmanifest" />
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
