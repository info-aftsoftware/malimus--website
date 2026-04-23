import type { Metadata } from "next";
import About from "@/components/About";

export const metadata: Metadata = {
  title: "Hakkımızda",
  description:
    "Antalya Ar-Ge Teknopark Mali Müşavirlik ve Danışmanlık hakkında bilgi. Teknokent ve Ar-Ge merkezi danışmanlığında 15+ yıl deneyim.",
};

export default function HakkimizPage() {
  return (
    <main className="min-h-screen bg-white pt-24">
      <About />
    </main>
  );
}
