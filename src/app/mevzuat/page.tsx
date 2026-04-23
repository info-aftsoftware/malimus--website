import type { Metadata } from "next";
import Mevzuat from "@/components/Mevzuat";

export const metadata: Metadata = {
  title: "Yasal Mevzuat & Teşvikler",
  description:
    "4691 ve 5746 sayılı kanunlar kapsamındaki vergi istisnasları, teşvik kalemleri ve yasal mevzuat rehberi.",
};

export default function MevzuatPage() {
  return (
    <main className="min-h-screen bg-navy-50 pt-24">
      <Mevzuat />
    </main>
  );
}
