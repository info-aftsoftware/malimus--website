import type { Metadata } from "next";
import Contact from "@/components/Contact";

export const metadata: Metadata = {
  title: "İletişim",
  description:
    "Antalya Ar-Ge Teknopark Mali Müşavirlik ile iletişime geçin. Teknopark, teknokent, TEKMER, Ar-Ge ve hibe danışmanlığı için ücretsiz ön görüşme.",
  keywords: [
    "teknopark mali müşavir iletişim",
    "teknokent muhasebeci antalya",
    "tekmer danışmanlık",
    "hibe danışmanı iletişim",
  ],
  alternates: { canonical: "/iletisim" },
};

export default function IletisimPage() {
  return (
    <main className="min-h-screen bg-white pt-24">
      <Contact headingLevel="h1" />
    </main>
  );
}
