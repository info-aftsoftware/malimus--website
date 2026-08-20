import type { Metadata } from "next";
import Mevzuat from "@/components/Mevzuat";

export const metadata: Metadata = {
  title: "Yasal Mevzuat & Teşvikler",
  description:
    "Teknopark, teknokent ve TEKMER firmaları için 4691 ve 5746 sayılı kanunlar kapsamındaki vergi istisnaları, hibe, destek ve teşvik kalemleri ile yasal mevzuat rehberi.",
  keywords: [
    "teknopark mevzuatı",
    "teknokent mevzuatı",
    "4691 sayılı kanun",
    "5746 sayılı kanun",
    "tekmer mevzuatı",
    "ar-ge teşvikleri",
    "hibe mevzuatı",
    "destek programları",
  ],
  alternates: { canonical: "/mevzuat" },
};

export default function MevzuatPage() {
  return (
    <main className="min-h-screen bg-navy-50 pt-24">
      <Mevzuat headingLevel="h1" />
    </main>
  );
}
