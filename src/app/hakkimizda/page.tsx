import type { Metadata } from "next";
import About from "@/components/About";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description:
    "Antalya Ar-Ge Teknopark Mali Müşavirlik ekibi: 23+ yıl teknopark ve teknokent mali müşavirlik deneyimi, 20+ yıl tarım sektörü CFO geçmişi ile hibe, destek ve teşvik süreçlerinde uzmanlık.",
  keywords: [
    "teknopark mali müşavir",
    "teknokent muhasebeci",
    "antalya mali müşavir",
    "saadet durukan",
    "kemal kökden",
    "hibe danışmanı",
    "tarım destekleri",
    "ar-ge destekleri",
  ],
  alternates: { canonical: "/hakkimizda" },
};

export default function HakkimizPage() {
  return (
    <main className="min-h-screen bg-white pt-24">
      <About headingLevel="h1" />
    </main>
  );
}
