import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BookOpen, Home, Phone } from "lucide-react";
import { iletisimBilgileri } from "@/lib/icerik";

/* Kurumsal tasarımla uyumlu Türkçe 404 sayfası (statik dışa aktarımda out/404.html). */
export const metadata: Metadata = {
  title: "Sayfa Bulunamadı",
  description: "Aradığınız sayfa taşınmış ya da yayından kaldırılmış olabilir.",
  robots: { index: false, follow: true },
};

export default function SayfaBulunamadi() {
  const iletisim = iletisimBilgileri();
  return (
    <main className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 min-h-[70vh] flex items-center py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(30,58,138,0.07) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <div className="section-container relative z-10">
        <div className="max-w-2xl mx-auto text-center">
          <p className="text-7xl sm:text-8xl font-black tracking-tight gradient-text">404</p>
          <h1 className="mt-4 text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight text-balance">
            Aradığınız sayfa bulunamadı
          </h1>
          <p className="mt-4 text-lg text-slate-500 leading-relaxed">
            Sayfa taşınmış ya da yayından kaldırılmış olabilir. Ana sayfadan hizmetlerimize ve
            makalelerimize ulaşabilir veya bizimle doğrudan iletişime geçebilirsiniz.
          </p>
          <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link href="/" className="btn-primary">
              <Home className="w-4 h-4" strokeWidth={2.2} />
              Ana Sayfaya Dön
            </Link>
            <Link href="/makaleler" className="btn-secondary">
              <BookOpen className="w-4 h-4" strokeWidth={2.2} />
              Makaleler
            </Link>
          </div>
          <a
            href={iletisim.telefonBaglantisi}
            className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-navy-700 hover:text-navy-900"
          >
            <Phone className="w-4 h-4" strokeWidth={2.2} />
            {iletisim.telefon}
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={2.5} />
          </a>
        </div>
      </div>
    </main>
  );
}
