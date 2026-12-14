"use client";

/**
 * Makaleler sayfasındaki kategori filtresi.
 *
 * Site statik olarak dışa aktarıldığı için (output: "export") filtre tarayıcıda
 * çalışır: sayfa tüm makalelerle birlikte üretilir, seçili kategori adres
 * satırındaki ?kategori=<kimlik> değerinden okunur. Kategori düğmeleri adresi
 * değiştirir (geri/ileri tuşları çalışır), doğrudan açılan kategori adresleri de
 * desteklenir. Kategori kimliği değişmediği için kategori adı panelden
 * değiştirilse bile eski filtre adresleri çalışmaya devam eder.
 */
import Link from "next/link";
import { Fragment, useCallback, useEffect, useState, type MouseEvent, type ReactNode } from "react";
import { BookOpen } from "lucide-react";

export interface FiltreKategorisi {
  id: string;
  ad: string;
  sayi: number;
  nokta: string;
}

export interface FiltreKarti {
  slug: string;
  kategoriId: string;
  kart: ReactNode;
}

const PARAMETRE = "kategori";

/** Adresteki değeri kategori kimliğine çevirir (eski ada dayalı adresler de tanınır). */
function kategoriCoz(deger: string | null, kategoriler: FiltreKategorisi[]): string | undefined {
  if (!deger) return undefined;
  const k =
    kategoriler.find((x) => x.id === deger) ??
    kategoriler.find((x) => x.ad.toLocaleLowerCase("tr") === deger.toLocaleLowerCase("tr"));
  return k?.id;
}

function adrestenOku(kategoriler: FiltreKategorisi[]) {
  if (typeof window === "undefined") return undefined;
  return kategoriCoz(new URLSearchParams(window.location.search).get(PARAMETRE), kategoriler);
}

const cipSinifi = (aktif: boolean) =>
  `flex-shrink-0 inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold border transition-all duration-200 ${
    aktif
      ? "bg-navy-700 text-white border-navy-700 shadow-button"
      : "bg-white text-slate-500 border-slate-200 hover:border-slate-300 hover:text-slate-700 hover:bg-slate-50"
  }`;

const sayiSinifi = (aktif: boolean) =>
  `text-xs font-bold px-1.5 py-0.5 rounded-full ${
    aktif ? "bg-white/20 text-white" : "bg-slate-100 text-slate-500"
  }`;

export default function MakaleFiltresi({
  kategoriler,
  kartlar,
  toplam,
  oneCikanSlug,
  oneCikanBolum,
  children,
}: {
  kategoriler: FiltreKategorisi[];
  kartlar: FiltreKarti[];
  toplam: number;
  oneCikanSlug?: string;
  oneCikanBolum?: ReactNode;
  children?: ReactNode;
}) {
  const [aktif, setAktif] = useState<string | undefined>(undefined);

  // İlk açılışta ve tarayıcının geri/ileri tuşlarında adresi oku.
  useEffect(() => {
    const guncelle = () => setAktif(adrestenOku(kategoriler));
    guncelle();
    window.addEventListener("popstate", guncelle);
    return () => window.removeEventListener("popstate", guncelle);
  }, [kategoriler]);

  const sec = useCallback((e: MouseEvent<HTMLAnchorElement>, id: string | undefined) => {
    // Yeni sekmede açma gibi değiştirici tuşlarda tarayıcının normal davranışı korunur.
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const adres = new URL(window.location.href);
    if (id) adres.searchParams.set(PARAMETRE, id);
    else adres.searchParams.delete(PARAMETRE);
    window.history.pushState(null, "", adres.pathname + adres.search + adres.hash);
    setAktif(id);
  }, []);

  const aktifKategori = kategoriler.find((k) => k.id === aktif);
  const gorunen = aktif
    ? kartlar.filter((k) => k.kategoriId === aktif)
    : kartlar.filter((k) => k.slug !== oneCikanSlug);

  return (
    <>
      {/* ════════════════════════════════════════════════════════════════
          CATEGORY FILTER BAR
      ════════════════════════════════════════════════════════════════ */}
      <div className="bg-white border-b border-slate-100 shadow-sm sticky top-16 z-20">
        <div className="section-container">
          <nav
            aria-label="Makale kategorileri"
            className="flex items-center gap-2 py-3.5 overflow-x-auto scrollbar-none"
          >
            <Link
              href="/makaleler/"
              onClick={(e) => sec(e, undefined)}
              aria-current={!aktif ? "page" : undefined}
              className={cipSinifi(!aktif)}
            >
              Tümü
              <span className={sayiSinifi(!aktif)}>{toplam}</span>
            </Link>

            {kategoriler.map((k) => {
              const secili = aktif === k.id;
              return (
                <Link
                  key={k.id}
                  href={`/makaleler/?${PARAMETRE}=${encodeURIComponent(k.id)}`}
                  onClick={(e) => sec(e, k.id)}
                  aria-current={secili ? "page" : undefined}
                  className={cipSinifi(secili)}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${secili ? "bg-gold-300" : k.nokta}`}
                  />
                  {k.ad}
                  <span className={sayiSinifi(secili)}>{k.sayi}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

      {/* ════════════════════════════════════════════════════════════════
          MAIN CONTENT
      ════════════════════════════════════════════════════════════════ */}
      <div className="section-container py-12 lg:py-16">
        {/* Öne çıkan makale ve konferans kaydı yalnızca filtre yokken.
            Bu öğe sunucu bileşeninden prop olarak gelir; React Flight onu anahtarsız ayrı bir
            parça olarak iletir. Kardeş öğeler arasında doğrudan çizilince React "key" uyarısı
            verdiği için sabit kimlikli bir Fragment içinde çizilir. */}
        {!aktif && <Fragment key="one-cikan-bolum">{oneCikanBolum}</Fragment>}

        {/* ── ACTIVE FILTER HEADER ──────────────────────────────────── */}
        {aktifKategori && (
          <div className="mb-8 flex items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {aktifKategori.ad} Makaleleri
              </h2>
              <p className="text-slate-500 text-sm mt-1" aria-live="polite">
                {gorunen.length} makale bulundu
              </p>
            </div>
            <div className="h-px flex-1 bg-slate-200" />
            <Link
              href="/makaleler/"
              onClick={(e) => sec(e, undefined)}
              className="flex-shrink-0 text-sm text-slate-500 hover:text-navy-700 font-medium transition-colors flex items-center gap-1.5"
            >
              <span aria-hidden="true">×</span> Filtreyi Kaldır
            </Link>
          </div>
        )}

        {/* ── SECTION LABEL (no filter) ─────────────────────────────── */}
        {!aktif && gorunen.length > 0 && (
          <div className="flex items-center gap-3 mb-7">
            <span className="w-1 h-6 rounded-full bg-gold-500 inline-block" />
            <h2 className="text-xl font-bold text-slate-800">Tüm Makaleler</h2>
          </div>
        )}

        {/* ── ARTICLE GRID ─────────────────────────────────────────── */}
        {gorunen.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {gorunen.map((k) => k.kart)}
          </div>
        ) : (
          /* ── EMPTY STATE ─────────────────────────────────────────── */
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center mb-6">
              <BookOpen className="w-9 h-9 text-slate-300" strokeWidth={1.5} />
            </div>
            <h3 className="text-xl font-bold text-slate-700 mb-2">
              {aktifKategori ? "Bu kategoride henüz makale yok" : "Henüz makale yok"}
            </h3>
            {aktifKategori && (
              <p className="text-slate-400 text-sm max-w-sm mb-8">
                <strong className="text-slate-600">{aktifKategori.ad}</strong>{" "}
                kategorisinde şu an için içerik bulunmamaktadır.
              </p>
            )}
            <Link href="/makaleler/" onClick={(e) => sec(e, undefined)} className="btn-primary">
              Tüm Makalelere Dön
            </Link>
          </div>
        )}

        {children}
      </div>
    </>
  );
}
