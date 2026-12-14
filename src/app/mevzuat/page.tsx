import type { Metadata } from "next";
import Mevzuat from "@/components/Mevzuat";
import { mevzuatSayfasi } from "@/lib/icerik";
import { sayfaMetadata } from "@/lib/sayfa-seo";

export function generateMetadata(): Metadata {
  return sayfaMetadata("mevzuat", "/mevzuat");
}

export default function MevzuatPage() {
  return (
    <main className="min-h-screen bg-navy-50 pt-24">
      <Mevzuat headingLevel="h1" icerik={mevzuatSayfasi()} />
    </main>
  );
}
