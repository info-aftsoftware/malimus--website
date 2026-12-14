/**
 * Panelin "Zengin metin" bloğundan gelen Markdown'u, makale sayfasının
 * zaten bildiği blok türlerine çevirir. Böylece zengin metin de sitenin
 * mevcut tipografisiyle (başlıklar, listeler, alıntılar, içindekiler) görünür.
 *
 * Desteklenenler: ## / ### başlıklar, - madde listesi, 1. numaralı liste,
 * > alıntı ve paragraflar. Satır içi **kalın**, *italik* ve [bağlantı](url)
 * biçimleri sayfada SatirIci bileşeni tarafından işlenir.
 */
import type { CozulmusBlok } from "./icerik-turleri";

export function zenginMetniCoz(markdown: string): CozulmusBlok[] {
  const bloklar: CozulmusBlok[] = [];
  const satirlar = markdown.replace(/\r\n?/g, "\n").split("\n");

  let paragraf: string[] = [];
  let liste: { tur: "liste" | "numarali"; maddeler: string[] } | null = null;
  let alinti: string[] = [];

  const paragrafiBitir = () => {
    if (paragraf.length) {
      bloklar.push({ tur: "paragraf", metin: paragraf.join(" ").trim() });
      paragraf = [];
    }
  };
  const listeyiBitir = () => {
    if (liste && liste.maddeler.length) bloklar.push(liste);
    liste = null;
  };
  const alintiyiBitir = () => {
    if (alinti.length) {
      bloklar.push({ tur: "alinti", metin: alinti.join(" ").trim() });
      alinti = [];
    }
  };
  const hepsiniBitir = () => {
    paragrafiBitir();
    listeyiBitir();
    alintiyiBitir();
  };

  for (const hamSatir of satirlar) {
    const satir = hamSatir.trimEnd();
    const bos = satir.trim() === "";

    if (bos) {
      hepsiniBitir();
      continue;
    }

    const baslik = satir.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (baslik) {
      hepsiniBitir();
      const seviye = baslik[1].length;
      bloklar.push({
        tur: seviye <= 2 ? "baslik2" : "baslik3",
        metin: baslik[2],
      });
      continue;
    }

    const madde = satir.match(/^\s{0,3}[-*+]\s+(.*)$/);
    const sirali = satir.match(/^\s{0,3}\d+[.)]\s+(.*)$/);
    if (madde || sirali) {
      paragrafiBitir();
      alintiyiBitir();
      const tur = madde ? "liste" : "numarali";
      if (!liste || liste.tur !== tur) {
        listeyiBitir();
        liste = { tur, maddeler: [] };
      }
      liste.maddeler.push((madde ?? sirali)![1].trim());
      continue;
    }

    const alintiSatiri = satir.match(/^\s{0,3}>\s?(.*)$/);
    if (alintiSatiri) {
      paragrafiBitir();
      listeyiBitir();
      alinti.push(alintiSatiri[1]);
      continue;
    }

    // Liste maddesinin devamı (girintili satır)
    if (liste && /^\s{2,}\S/.test(hamSatir)) {
      const son = liste.maddeler.length - 1;
      liste.maddeler[son] = `${liste.maddeler[son]} ${satir.trim()}`;
      continue;
    }

    listeyiBitir();
    alintiyiBitir();
    paragraf.push(satir.trim());
  }

  hepsiniBitir();
  return bloklar;
}
