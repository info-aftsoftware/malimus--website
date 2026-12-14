import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  Calendar,
  Clock,
  User,
  ArrowLeft,
  ChevronRight,
  MessageCircle,
} from "lucide-react";
import { SatirIci, TireyiKoru } from "@/components/cms/Metin";
import { kapakSinifi, kategoriStili } from "@/lib/cms-haritalari";
import {
  genelAyarlar,
  kategoriler,
  makaleBul as makaleBySlug,
  makaleler as tumMakaleler,
  makalelerSayfasi,
  seoAyarlari,
} from "@/lib/icerik";
import type { CozulmusBlok } from "@/lib/icerik-turleri";
import { guvenliBaglanti } from "@/lib/icerik-yardimcilari";
import { SITE_URL, jsonLd, mutlakUrl } from "@/lib/site";

/* ── Slugify helper (Turkish-aware) ──────────────────────────────────────── */
const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9\s\-ğüşıöçĞÜŞİÖÇ]/g, "")
    .replace(/\s+/g, "-");

/* ── Content block renderer ───────────────────────────────────────────────── */
function renderBlock(block: CozulmusBlok, index: number) {
  switch (block.tur) {
    case "paragraf":
      return (
        <p
          key={index}
          className="text-slate-700 leading-relaxed mb-5 text-base"
        >
          <SatirIci metin={block.metin} />
        </p>
      );

    case "baslik2":
      return (
        <h2
          key={index}
          id={slugify(block.metin)}
          className="text-2xl font-bold text-slate-900 mt-10 mb-4 pb-2 border-b border-slate-100 scroll-mt-28"
        >
          <TireyiKoru metin={block.metin} />
        </h2>
      );

    case "baslik3":
      return (
        <h3
          key={index}
          className="text-xl font-semibold text-slate-800 mt-7 mb-3"
        >
          <TireyiKoru metin={block.metin} />
        </h3>
      );

    case "liste":
      return (
        <ul key={index} className="mb-5 space-y-2">
          {block.maddeler.map((item, i) => (
            <li key={i} className="flex gap-2 text-slate-700">
              <span className="text-[#1E3A8A] font-bold mt-0.5 flex-shrink-0 leading-relaxed">
                ›
              </span>
              <span className="leading-relaxed">
                <SatirIci metin={item} />
              </span>
            </li>
          ))}
        </ul>
      );

    case "numarali":
      return (
        <ol key={index} className="mb-5 space-y-3 list-none">
          {block.maddeler.map((item, i) => (
            <li key={i} className="flex gap-3 text-slate-700">
              <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[#1E3A8A] text-white text-xs flex items-center justify-center font-bold mt-0.5">
                {i + 1}
              </span>
              <span className="mt-0.5 leading-relaxed">
                <SatirIci metin={item} />
              </span>
            </li>
          ))}
        </ol>
      );

    case "bilgiKutusu": {
      const VARIANTS = {
        info: {
          wrapper: "bg-blue-50 border-blue-200",
          icon: "ℹ️",
          text: "text-blue-800",
        },
        warning: {
          wrapper: "bg-amber-50 border-amber-200",
          icon: "⚠️",
          text: "text-amber-800",
        },
        success: {
          wrapper: "bg-emerald-50 border-emerald-200",
          icon: "✅",
          text: "text-emerald-800",
        },
        tip: {
          wrapper: "bg-purple-50 border-purple-200",
          icon: "💡",
          text: "text-purple-800",
        },
      } as const;
      const v = block.stil && block.stil in VARIANTS ? block.stil : "info";
      const s = VARIANTS[v];
      return (
        <div
          key={index}
          className={`${s.wrapper} border rounded-xl p-4 mb-5 flex gap-3`}
        >
          <span className="text-lg flex-shrink-0 mt-0.5 leading-none">
            {s.icon}
          </span>
          <p
            className={`${s.text} text-sm leading-relaxed whitespace-pre-line`}
          >
            <SatirIci metin={block.metin} />
          </p>
        </div>
      );
    }

    case "alinti":
      return (
        <blockquote
          key={index}
          className="border-l-4 border-[#C8A84B] pl-4 my-6 italic text-slate-600 bg-amber-50 py-3 pr-4 rounded-r-lg"
        >
          <SatirIci metin={block.metin} />
        </blockquote>
      );

    case "gorsel":
      return (
        <figure key={index} className="my-7">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={block.gorsel}
            alt={block.aciklama ?? ""}
            loading="lazy"
            className="w-full h-auto rounded-xl border border-slate-100 shadow-card"
          />
          {block.altYazi && (
            <figcaption className="mt-2.5 text-center text-sm text-slate-500">
              {block.altYazi}
            </figcaption>
          )}
        </figure>
      );

    default:
      return null;
  }
}

/* ── Static params ────────────────────────────────────────────────────────── */
export function generateStaticParams() {
  return tumMakaleler().map((m) => ({ slug: m.slug }));
}

/* ── Types ────────────────────────────────────────────────────────────────── */
type Props = { params: Promise<{ slug: string }> };

/* ── Metadata ─────────────────────────────────────────────────────────────── */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const makale = makaleBySlug(slug);
  if (!makale) return { title: "Makale Bulunamadı" };
  const baslik = makale.seoBaslik ?? makale.baslik;
  const aciklama = makale.seoAciklama ?? makale.ozet;
  return {
    title: baslik,
    description: aciklama,
    keywords: [...makale.etiketler, ...seoAyarlari().makaleEkAnahtarKelimeleri],
    alternates: { canonical: `/makaleler/${makale.slug}` },
    openGraph: {
      title: baslik,
      description: aciklama,
      type: "article",
      publishedTime: makale.tarihISO,
      authors: [makale.yazar],
      tags: makale.etiketler,
      url: `${SITE_URL}/makaleler/${makale.slug}/`,
    },
    twitter: {
      card: "summary_large_image",
      title: baslik,
      description: aciklama,
    },
  };
}

/* ════════════════════════════════════════════════════════════════════════════
   PAGE
════════════════════════════════════════════════════════════════════════════ */
export default async function MakaleDetayPage({ params }: Props) {
  const { slug } = await params;
  const makale = makaleBySlug(slug);
  if (!makale) notFound();
  const makaleler = tumMakaleler();
  const genel = genelAyarlar();
  const kategoriListesi = kategoriler();
  const danisma = makalelerSayfasi().danismaKutusu;

  /* Sidebar: prefer same-category, fill with others if fewer than 3 */
  const sameCat = makaleler
    .filter((m) => m.slug !== slug && m.kategoriId === makale.kategoriId)
    .slice(0, 3);
  const needed = 3 - sameCat.length;
  const fillIn =
    needed > 0
      ? makaleler
          .filter((m) => m.slug !== slug && m.kategoriId !== makale.kategoriId)
          .slice(0, needed)
      : [];
  const digerMakaleler = [...sameCat, ...fillIn];

  /* TOC: heading2 blocks only */
  const tocItems = makale.icerik.filter(
    (b): b is Extract<CozulmusBlok, { tur: "baslik2" }> => b.tur === "baslik2",
  );

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: makale.baslik,
    description: makale.ozet,
    author: { "@type": "Person", name: makale.yazar },
    datePublished: makale.tarihISO,
    dateModified: makale.tarihISO,
    keywords: makale.etiketler.join(", "),
    articleSection: makale.kategori,
    inLanguage: "tr-TR",
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/makaleler/${makale.slug}/`,
    },
    publisher: {
      "@type": "Organization",
      name: genel.kurumAdi,
      logo: {
        "@type": "ImageObject",
        url: mutlakUrl(genel.logo),
      },
    },
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(articleJsonLd) }}
      />
      {/* Top category color bar */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${kapakSinifi(makale.kapakRengi)}`} />

      <div className="section-container py-10 lg:py-14">
        {/* ── BREADCRUMB ──────────────────────────────────────────────── */}
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-1.5 text-sm text-slate-400 mb-10 flex-wrap"
        >
          <Link href="/" className="hover:text-navy-600 transition-colors">
            Ana Sayfa
          </Link>
          <ChevronRight
            className="w-3.5 h-3.5 text-slate-300 flex-shrink-0"
            strokeWidth={2}
          />
          <Link
            href="/makaleler"
            className="hover:text-navy-600 transition-colors"
          >
            Makaleler
          </Link>
          <ChevronRight
            className="w-3.5 h-3.5 text-slate-300 flex-shrink-0"
            strokeWidth={2}
          />
          <span className="text-slate-600 font-medium line-clamp-1 max-w-[240px] sm:max-w-sm">
            {makale.baslik}
          </span>
        </nav>

        {/* ── TWO-COLUMN GRID ─────────────────────────────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10 xl:gap-14 items-start">
          {/* ════════════════════════════════════════════════════════════
              LEFT — ARTICLE
          ════════════════════════════════════════════════════════════ */}
          <article>
            {/* Category badge */}
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${kategoriStili(makale.kategoriId, kategoriListesi).badge}`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
              {makale.kategori}
            </span>

            {/* H1 */}
            <h1 className="mt-4 text-3xl sm:text-4xl font-bold text-slate-900 leading-tight tracking-tight">
              {makale.baslik}
            </h1>

            {/* Lead / excerpt */}
            <p className="mt-4 text-lg text-slate-500 leading-relaxed">
              <TireyiKoru metin={makale.ozet} />
            </p>

            {/* Meta row */}
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
              <span className="flex items-center gap-1.5">
                <User
                  className="w-4 h-4 text-slate-400 flex-shrink-0"
                  strokeWidth={1.8}
                />
                <span className="font-medium text-slate-700">
                  {makale.yazar}
                </span>
              </span>
              <span className="hidden sm:inline text-slate-300" aria-hidden>
                ·
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar
                  className="w-4 h-4 text-slate-400 flex-shrink-0"
                  strokeWidth={1.8}
                />
                <time dateTime={makale.tarihISO}>{makale.tarih}</time>
              </span>
              <span className="hidden sm:inline text-slate-300" aria-hidden>
                ·
              </span>
              <span className="flex items-center gap-1.5">
                <Clock
                  className="w-4 h-4 text-slate-400 flex-shrink-0"
                  strokeWidth={1.8}
                />
                {makale.okumaSuresi} dk okuma
              </span>
            </div>

            {/* Etiketler */}
            <div className="mt-4 flex flex-wrap gap-1.5">
              {makale.etiketler.map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2.5 py-1 rounded-md bg-white text-slate-500 border border-slate-200 font-medium"
                >
                  {tag}
                </span>
              ))}
            </div>

            {/* Gold divider */}
            <div className="mt-8 h-0.5 bg-gradient-to-r from-[#C8A84B] via-[#FBBF24] to-transparent rounded-full" />

            {/* ── CONTENT BODY ─────────────────────────────────────────── */}
            <div className="mt-8 bg-white rounded-2xl border border-slate-100 shadow-card p-7 sm:p-10">
              {makale.icerik.map((block, idx) => renderBlock(block, idx))}
            </div>

            {/* ── BACK BUTTON ──────────────────────────────────────────── */}
            <div className="mt-10">
              <Link
                href="/makaleler"
                className="inline-flex items-center gap-2 text-sm font-semibold text-navy-700 hover:text-navy-900 transition-colors group"
              >
                <ArrowLeft
                  className="w-4 h-4 transition-transform group-hover:-translate-x-0.5"
                  strokeWidth={2.5}
                />
                Tüm Makaleler
              </Link>
            </div>
          </article>

          {/* ════════════════════════════════════════════════════════════
              RIGHT — STICKY SIDEBAR
          ════════════════════════════════════════════════════════════ */}
          <aside className="lg:sticky lg:top-24 flex flex-col gap-5">
            {/* ── İÇİNDEKİLER (TOC) ───────────────────────────────────── */}
            {tocItems.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-card p-6">
                <div className="flex items-center gap-2 mb-4">
                  {/* simple list icon via SVG */}
                  <svg
                    className="w-4 h-4 text-navy-600 flex-shrink-0"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={2}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M4 6h16M4 10h12M4 14h8"
                    />
                  </svg>
                  <h3 className="text-xs font-bold text-slate-700 uppercase tracking-[0.12em]">
                    İçindekiler
                  </h3>
                </div>
                <ul className="space-y-0.5">
                  {tocItems.map((b, i) => (
                    <li key={i}>
                      <a
                        href={`#${slugify(b.metin)}`}
                        className="flex items-start gap-2 py-1.5 px-2 rounded-lg text-[13px] text-slate-500 hover:text-navy-700 hover:bg-navy-50 transition-all group"
                      >
                        <span className="w-1 h-1 rounded-full bg-slate-300 group-hover:bg-navy-500 flex-shrink-0 mt-2 transition-colors" />
                        <span className="leading-snug"><TireyiKoru metin={b.metin} /></span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* ── HIZLI DANIŞMA CTA ────────────────────────────────────── */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-navy-800 to-navy-600 p-6 shadow-navy">
              {/* Ambient glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(ellipse 80% 60% at 90% 10%, rgba(200,168,75,0.22) 0%, transparent 60%)",
                }}
              />
              {/* Grid overlay */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  backgroundImage:
                    "linear-gradient(rgba(255,255,255,0.025) 1px, transparent 1px)," +
                    "linear-gradient(90deg, rgba(255,255,255,0.025) 1px, transparent 1px)",
                  backgroundSize: "28px 28px",
                }}
              />

              <div className="relative z-10">
                {/* Icon */}
                <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center mb-4">
                  <MessageCircle
                    className="w-5 h-5 text-gold-400"
                    strokeWidth={1.8}
                  />
                </div>

                <h3 className="text-white font-bold text-base leading-snug mb-2">
                  {danisma.baslik}
                </h3>
                <p className="text-white/60 text-sm leading-relaxed mb-5">
                  <TireyiKoru metin={danisma.metin} />
                </p>

                <Link
                  href={guvenliBaglanti(danisma.butonBaglantisi)}
                  className="btn-gold w-full justify-center text-sm"
                >
                  {danisma.butonMetni}
                </Link>

                <p className="mt-3 text-[11px] text-white/30 text-center">
                  {[genel.uyelikRozeti, danisma.altNot].filter(Boolean).join(" · ")}
                </p>
              </div>
            </div>

            {/* ── DİĞER MAKALELER ──────────────────────────────────────── */}
            {digerMakaleler.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-100 shadow-card p-6">
                <h3 className="text-xs font-bold text-slate-700 uppercase tracking-[0.12em] mb-4">
                  Diğer Makaleler
                </h3>
                <ul className="space-y-4">
                  {digerMakaleler.map((m) => (
                    <li key={m.slug}>
                      <Link
                        href={`/makaleler/${m.slug}`}
                        className="group flex flex-col gap-1"
                      >
                        <span className="text-[13px] font-medium text-slate-700 group-hover:text-navy-700 leading-snug line-clamp-2 transition-colors">
                          {m.baslik}
                        </span>
                        <span className="flex items-center gap-1.5 text-xs text-slate-400">
                          <Calendar className="w-3 h-3" strokeWidth={1.8} />
                          {m.tarih}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
                <Link
                  href="/makaleler"
                  className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-center gap-1.5 text-xs font-semibold text-navy-600 hover:text-navy-800 transition-colors"
                >
                  Tüm Makaleleri Gör
                  <ChevronRight className="w-3.5 h-3.5" strokeWidth={2.5} />
                </Link>
              </div>
            )}
          </aside>
          {/* end sidebar */}
        </div>
        {/* end two-column grid */}
      </div>
    </div>
  );
}
