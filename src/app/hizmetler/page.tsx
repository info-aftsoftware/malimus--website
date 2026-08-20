import type { Metadata } from "next";
import Services from "@/components/Services";

export const metadata: Metadata = {
  title: "Hizmetlerimiz",
  description:
    "Teknopark mali müşavirlik, teknokent muhasebeci hizmeti, TEKMER danışmanlığı, Ar-Ge merkezi desteği, vergi planlaması, SGK teşvikleri, TÜBİTAK, KOSGEB, IPARD ve tarım hibeleri proje yönetimi.",
  keywords: [
    "teknopark mali müşavir",
    "teknokent muhasebeci",
    "tekmer mali müşavir",
    "ar-ge mali müşavir",
    "hibe danışmanlığı",
    "destek başvurusu",
    "tübitak proje yönetimi",
    "kosgeb destekleri",
    "ipard destekleri",
    "tarım destekleri",
    "vergi planlaması",
  ],
  alternates: { canonical: "/hizmetler" },
};

export default function HizmetlerPage() {
  return (
    <main className="min-h-screen bg-white pt-24">
      <Services headingLevel="h1" />
    </main>
  );
}
