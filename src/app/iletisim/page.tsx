import type { Metadata } from "next";
import Contact from "@/components/Contact";

export const metadata: Metadata = {
  title: "İletişim",
  description:
    "Antalya Ar-Ge Teknopark Mali Müşavirlik ile iletişime geçin. Ücretsiz ön görüşme için bizimle bağlantı kurun.",
};

export default function IletisimPage() {
  return (
    <main className="min-h-screen bg-white pt-24">
      <Contact />
    </main>
  );
}
