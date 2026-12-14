import Hero from "@/components/Hero";
import Services from "@/components/Services";
import Mevzuat from "@/components/Mevzuat";
import About from "@/components/About";
import WhyUs from "@/components/WhyUs";
import Contact from "@/components/Contact";
import {
  anaSayfa,
  ekip,
  genelAyarlar,
  hakkimizdaSayfasi,
  hizmetlerSayfasi,
  iletisimBilgileri,
  iletisimSayfasi,
  mevzuatSayfasi,
  nedenBizSayfasi,
} from "@/lib/icerik";

export default function Home() {
  const genel = genelAyarlar();
  const uyeler = ekip();
  const portreler = uyeler
    .filter((u) => u.anaSayfadaGoster)
    .map((u) => ({
      foto: u.foto,
      ad: u.ad,
      unvanOneki: u.unvanOneki,
      unvan: u.unvan,
      oran: u.anaSayfaFotoOrani,
    }));

  return (
    <main>
      <Hero
        icerik={anaSayfa()}
        istatistikler={genel.istatistikler}
        portreler={portreler}
      />
      <Services icerik={hizmetlerSayfasi()} />
      <Mevzuat icerik={mevzuatSayfasi()} />
      <About
        icerik={hakkimizdaSayfasi()}
        ekip={uyeler}
        istatistikler={genel.istatistikler}
      />
      <WhyUs icerik={nedenBizSayfasi()} />
      <Contact
        icerik={iletisimSayfasi()}
        iletisim={iletisimBilgileri()}
        ticariUnvan={genel.ticariUnvan}
      />
    </main>
  );
}
