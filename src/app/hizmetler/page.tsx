import type { Metadata } from "next";
import Services from "@/components/Services";

export const metadata: Metadata = {
  title: "Hizmetlerimiz",
  description:
    "Teknokent danışmanlığı, Ar-Ge merkezi desteği, vergi planlaması, SGK teşvikleri ve TÜBİTAK proje yönetimi hizmetlerimiz.",
};

export default function HizmetlerPage() {
  return (
    <main className="min-h-screen bg-white pt-24">
      <Services />
    </main>
  );
}
