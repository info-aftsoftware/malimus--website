import type { Metadata } from "next";
import About from "@/components/About";
import { ekip, genelAyarlar, hakkimizdaSayfasi } from "@/lib/icerik";
import { sayfaMetadata } from "@/lib/sayfa-seo";

export function generateMetadata(): Metadata {
  return sayfaMetadata("hakkimizda", "/hakkimizda");
}

export default function HakkimizPage() {
  return (
    <main className="min-h-screen bg-white pt-16">
      <About
        headingLevel="h1"
        icerik={hakkimizdaSayfasi()}
        ekip={ekip()}
        istatistikler={genelAyarlar().istatistikler}
      />
    </main>
  );
}
