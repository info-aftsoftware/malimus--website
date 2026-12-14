import type { Metadata } from "next";
import Services from "@/components/Services";
import { hizmetlerSayfasi } from "@/lib/icerik";
import { sayfaMetadata } from "@/lib/sayfa-seo";

export function generateMetadata(): Metadata {
  return sayfaMetadata("hizmetler", "/hizmetler");
}

export default function HizmetlerPage() {
  return (
    <main className="min-h-screen bg-white pt-16">
      <Services headingLevel="h1" icerik={hizmetlerSayfasi()} />
    </main>
  );
}
