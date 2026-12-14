/**
 * Panelden gelen düz metni güvenli biçimde React öğelerine çeviren küçük
 * bileşenler. HTML yorumlanmaz (dangerouslySetInnerHTML kullanılmaz); yalnızca
 * aşağıdaki işaretler tanınır:
 *
 *   Başlıklarda   [[vurgulu kelimeler]]    → sitenin renkli vurgu stili
 *   Metinlerde    **kalın**  *italik*  [bağlantı metni](https://...)
 *   Çok satırlı   satır sonları            → <br />
 */
import { Fragment, type CSSProperties, type ReactNode } from "react";
import { disBaglantiMi, guvenliBaglanti } from "@/lib/icerik-yardimcilari";

/* ─── [[Vurgu]] ───────────────────────────────────────────────────────────── */

export function Vurgulu({
  metin,
  sinif = "gradient-text",
  stil,
  kelimeSonuKirilmasin = true,
}: {
  metin: string;
  sinif?: string;
  stil?: CSSProperties;
  /** Tire içeren kelimeleri (ör. "Ar-Ge") satır sonunda bölünmez yapar (varsayılan: açık). */
  kelimeSonuKirilmasin?: boolean;
}) {
  const parcalar = metin.split(/(\[\[[^\]]+\]\])/g).filter((p) => p !== "");
  return (
    <>
      {parcalar.map((p, i) => {
        const vurgu = p.match(/^\[\[([^\]]+)\]\]$/);
        if (vurgu) {
          return (
            <span key={i} className={sinif} style={stil}>
              {vurgu[1]}
            </span>
          );
        }
        // Kapanmamış (eşi olmayan) [[ veya ]] işareti sitede görünmez.
        const duz = p.replace(/\[\[|\]\]/g, "");
        return (
          <Fragment key={i}>
            {kelimeSonuKirilmasin ? <TireliKelimeler metin={duz} /> : duz}
          </Fragment>
        );
      })}
    </>
  );
}

/**
 * Tire içeren kısa kelimelerin (ör. "Ar-Ge", "E-posta") dar ekranlarda tireden
 * bölünüp iki satıra ayrılmasını engeller. Metin değişmez; yalnızca bu kelimeler
 * bölünmeyen bir <span> içine alınır (arama motorları için metin aynı kalır).
 */
export function TireyiKoru({ metin }: { metin: string }) {
  return <TireliKelimeler metin={metin} />;
}

/* Eşi olmayan kalın yazı işareti (**) sitede yıldız olarak görünmesin. */
const ESIZ_KALIN = /\*\*/g;

function TireliKelimeler({ metin }: { metin: string }) {
  const parcalar = metin.split(TIRELI);
  return (
    <>
      {parcalar.map((p, i) =>
        i % 2 === 1 ? (
          <span key={i} className="whitespace-nowrap">
            {p}
          </span>
        ) : (
          <Fragment key={i}>{p}</Fragment>
        ),
      )}
    </>
  );
}

/* Harf/rakamla başlayıp biten, tire içeren kelime (ör. Ar-Ge, 2025-2026). */
const TIRELI = /([0-9A-Za-zÇĞİÖŞÜçğıöşâîû]+(?:-[0-9A-Za-zÇĞİÖŞÜçğıöşâîû]+)+)/g;

/** Başlıktaki [[ ]] işaretlerini kaldırır (SEO / aria metinleri için). */
export const vurgusuz = (metin: string) => metin.replace(/\[\[([^\]]+)\]\]/g, "$1");

/* ─── Satır içi biçim: **kalın**, *italik*, [bağlantı](url) ──────────────── */

const SATIR_ICI =
  /(\\[\\*_[\]()])|\*\*(.+?)\*\*|__(.+?)__|\*(?!\s)(.+?)\*|(?<![A-Za-z0-9ÇĞİÖŞÜçğıöşü])_(?!\s)(.+?)_(?![A-Za-z0-9ÇĞİÖŞÜçğıöşü])|\[([^\]]+)\]\(([^)\s]+)\)/g;

export function SatirIci({
  metin,
  kalinSinif,
  baglantiSinif = "font-semibold text-navy-700 underline decoration-gold-400 underline-offset-2 hover:text-navy-900",
}: {
  metin: string;
  kalinSinif?: string;
  baglantiSinif?: string;
}): ReactNode {
  const sonuc: ReactNode[] = [];
  let son = 0;
  let anahtar = 0;

  for (const m of metin.matchAll(SATIR_ICI)) {
    const index = m.index ?? 0;
    if (index > son)
      sonuc.push(<TireliKelimeler key={anahtar++} metin={metin.slice(son, index).replace(ESIZ_KALIN, "")} />);
    const [tam, kacis, kalin1, kalin2, italik1, italik2, bagMetin, bagUrl] = m;

    if (kacis) {
      sonuc.push(kacis.slice(1));
    } else if (kalin1 ?? kalin2) {
      sonuc.push(
        <strong key={anahtar++} className={kalinSinif}>
          <SatirIci metin={(kalin1 ?? kalin2)!} baglantiSinif={baglantiSinif} />
        </strong>,
      );
    } else if (italik1 ?? italik2) {
      sonuc.push(
        <em key={anahtar++}>
          <SatirIci metin={(italik1 ?? italik2)!} kalinSinif={kalinSinif} baglantiSinif={baglantiSinif} />
        </em>,
      );
    } else if (bagMetin && bagUrl) {
      const href = guvenliBaglanti(bagUrl);
      const dis = disBaglantiMi(href);
      sonuc.push(
        <a
          key={anahtar++}
          href={href}
          className={baglantiSinif}
          {...(dis ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {bagMetin}
        </a>,
      );
    } else {
      sonuc.push(<TireliKelimeler key={anahtar++} metin={tam} />);
    }
    son = index + tam.length;
  }
  if (son < metin.length)
    sonuc.push(<TireliKelimeler key={anahtar++} metin={metin.slice(son).replace(ESIZ_KALIN, "")} />);
  return <>{sonuc}</>;
}

/* ─── Satır sonlarını koruyan metin ──────────────────────────────────────── */

export function CokSatirli({ metin }: { metin: string }) {
  const satirlar = metin.split(/\r?\n/);
  return (
    <>
      {satirlar.map((s, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          <TireliKelimeler metin={s} />
        </Fragment>
      ))}
    </>
  );
}
