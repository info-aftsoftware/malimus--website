import type { Metadata } from "next";
import Link from "next/link";
import {
  Calendar,
  Clock,
  ArrowRight,
  BookOpen,
  Tag,
  PlayCircle,
  ExternalLink,
} from "lucide-react";
import VideoEmbed from "@/components/VideoEmbed";
import MakaleFiltresi from "@/components/MakaleFiltresi";
import { Vurgulu, TireyiKoru } from "@/components/cms/Metin";
import { kapakSinifi, kategoriStili } from "@/lib/cms-haritalari";
import {
  kategoriler,
  kullanilanKategoriler,
  makaleler as tumMakaleler,
  makalelerSayfasi,
  oneCikanMakale,
  videolar,
} from "@/lib/icerik";
import { guvenliBaglanti } from "@/lib/icerik-yardimcilari";
import { sayfaMetadata } from "@/lib/sayfa-seo";

/* ── SEO (Panel → Ayarlar → SEO) ─────────────────────────────────────────── */
export function generateMetadata(): Metadata {
  return sayfaMetadata("makaleler", "/makaleler");
}

/* ════════════════════════════════════════════════════════════════════════════
   PAGE
════════════════════════════════════════════════════════════════════════════ */
export default function MakalelerPage() {
  const makaleler = tumMakaleler();
  const sayfa = makalelerSayfasi();
  const kategoriListesi = kategoriler();
  /* Yalnızca en az bir makalesi olan kategoriler ziyaretçiye gösterilir. */
  const KATEGORILER = kullanilanKategoriler();
  const videoListesi = videolar();
  const KONFERANS = videoListesi[0];
  const digerVideolar = videoListesi.slice(1);

  /* Öne çıkan makale yalnızca filtre seçili değilken gösterilir (MakaleFiltresi). */
  const featuredMakale = oneCikanMakale();

  return (
    <div className="bg-slate-50 min-h-screen">
      {/* ════════════════════════════════════════════════════════════════
          HERO
      ════════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 border-b border-slate-200 py-16 lg:py-24">
        {/* subtle dot grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "radial-gradient(circle, rgba(30,58,138,0.07) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        <div className="section-container relative z-10">
          <div className="max-w-3xl mx-auto text-center">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gold-500/10 border border-gold-400/30 mb-6">
              <BookOpen className="w-3.5 h-3.5 text-gold-600" strokeWidth={2} />
              <span className="text-gold-700 text-xs font-bold tracking-widest uppercase">
                {sayfa.rozet}
              </span>
            </div>

            {/* H1 */}
            <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 leading-tight tracking-tight text-balance">
              <Vurgulu metin={sayfa.baslik} />
            </h1>

            <p className="mt-5 text-lg text-slate-500 leading-relaxed max-w-2xl mx-auto">
              <TireyiKoru metin={sayfa.aciklama} />
            </p>

            {/* Quick stats */}
            <div className="mt-10 flex flex-wrap items-center justify-center gap-8">
              {[
                { value: makaleler.length, label: "Makale" },
                { value: KATEGORILER.length, label: "Konu Alanı" },
                { value: videoListesi.length, label: "Konferans" },
              ].map(({ value, label }) => (
                <div key={label} className="text-center">
                  <p className="text-3xl font-bold text-navy-700">{value}</p>
                  <p className="text-xs text-slate-400 uppercase tracking-wide mt-0.5">
                    {label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <MakaleFiltresi
        kategoriler={KATEGORILER.map((k) => ({
          id: k.id,
          ad: k.ad,
          sayi: k.sayi,
          nokta: kategoriStili(k.id, kategoriListesi).dot,
        }))}
        toplam={makaleler.length}
        oneCikanSlug={featuredMakale?.slug}
        kartlar={makaleler.map((makale) => {
          const s = kategoriStili(makale.kategoriId, kategoriListesi);
          return {
            slug: makale.slug,
            kategoriId: makale.kategoriId,
            kart: (
            <Link
              key={makale.slug}
              href={`/makaleler/${makale.slug}`}
              className="group bg-white rounded-2xl border border-slate-100 shadow-card hover:shadow-card-hover hover:-translate-y-1.5 transition-all duration-300 flex flex-col overflow-hidden"
            >
              {/* Gradient top bar */}
              <div
                className={`h-1.5 bg-gradient-to-r ${s.bar} flex-shrink-0`}
              />

              <div className="flex flex-col flex-1 p-6">
                {/* Category badge */}
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border w-fit ${s.badge}`}
                >
                  <span className={`w-1 h-1 rounded-full ${s.dot}`} />
                  {makale.kategori}
                </span>

                {/* Title */}
                <h2 className="mt-3 text-base font-bold text-slate-900 group-hover:text-navy-700 transition-colors leading-snug line-clamp-2">
                  {makale.baslik}
                </h2>

                {/* Excerpt */}
                <p className="mt-2.5 text-sm text-slate-500 leading-relaxed line-clamp-2 flex-1">
                  <TireyiKoru metin={makale.ozet} />
                </p>

                {/* Tags */}
                <div className="mt-3.5 flex flex-wrap gap-1.5">
                  {makale.etiketler.slice(0, 2).map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-2 py-0.5 rounded-md bg-slate-50 text-slate-400 border border-slate-100"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                {/* Divider + meta row */}
                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-3 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" strokeWidth={1.8} />
                      {makale.tarih}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" strokeWidth={1.8} />
                      {makale.okumaSuresi} dk
                    </span>
                  </div>

                  <span className="flex items-center gap-1 text-sm font-semibold text-navy-600 group-hover:text-navy-800 transition-colors">
                    Devamını Oku
                    <ArrowRight
                      className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                      strokeWidth={2.5}
                    />
                  </span>
                </div>
              </div>
            </Link>
            ),
          };
        })}
        oneCikanBolum={
          featuredMakale && (
          <div className="mb-12 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* ── KONFERANS KAYDI (sol · baskın kart) ─────────────── */}
            {KONFERANS && (
            <aside className="lg:col-span-6">
              <div className="relative h-full">
                {/* Altın hale */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -inset-3 rounded-[2.25rem] bg-gold-500/15 blur-2xl"
                />

                <div className="relative h-full flex flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 ring-2 ring-gold-400/50 shadow-gold">
                  {/* Üst gradyan çizgi */}
                  <div className="h-1.5 flex-shrink-0 bg-gradient-to-r from-gold-600 via-gold-400 to-gold-300" />

                  <div className="flex flex-1 flex-col p-6 sm:p-8">
                    {/* Etiket */}
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gold-500 shadow-gold">
                        <PlayCircle
                          className="w-3.5 h-3.5 text-white"
                          strokeWidth={2.4}
                        />
                        <span className="text-white text-xs font-bold tracking-widest uppercase">
                          {KONFERANS.etiket || "Konferans"}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border border-white/15 bg-white/10 text-white/70">
                        <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse-slow" />
                        Kayıt
                      </span>
                    </div>

                    {/* Oynatıcı */}
                    <div className="mt-5">
                      <VideoEmbed
                        videoId={KONFERANS.videoId}
                        title={KONFERANS.baslik}
                        etiket={KONFERANS.etiket || "Konferans"}
                        showTitle={false}
                      />
                    </div>

                    {/* Başlık */}
                    <h3 className="mt-5 text-lg sm:text-xl font-bold text-white leading-snug tracking-tight">
                      {KONFERANS.baslik}
                    </h3>

                    {/* Açıklama */}
                    <p className="mt-2.5 flex-1 text-sm text-white/60 leading-relaxed">
                      <TireyiKoru metin={KONFERANS.aciklama ?? ""} />
                    </p>

                    {/* Alt satır */}
                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-white/10 pt-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-white/40 truncate">
                        {KONFERANS.kurum}
                      </span>
                      <a
                        href={`https://www.youtube.com/watch?v=${KONFERANS.videoId}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex flex-shrink-0 items-center gap-1.5 text-sm font-semibold text-gold-300 transition-colors hover:text-gold-200"
                      >
                        YouTube&apos;da izle
                        <ExternalLink
                          className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                          strokeWidth={2.2}
                        />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
            )}

            {/* ── ÖNE ÇIKAN MAKALE (sağ) ──────────────────────────── */}
            <div className={KONFERANS ? "lg:col-span-6" : "lg:col-span-12"}>
              <div
                className={`relative h-full overflow-hidden rounded-3xl bg-gradient-to-br ${kapakSinifi(featuredMakale.kapakRengi)} border border-white/10 shadow-card`}
              >
                {/* Dekoratif katmanlar */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(ellipse 55% 70% at 90% 40%, rgba(255,255,255,0.07) 0%, transparent 60%)," +
                      "radial-gradient(ellipse 40% 60% at 5% 80%, rgba(0,0,0,0.12) 0%, transparent 55%)",
                  }}
                />
                <div
                  aria-hidden="true"
                  className="absolute -right-16 -top-16 w-72 h-72 rounded-full bg-white/[0.04]"
                />
                <div
                  aria-hidden="true"
                  className="absolute right-32 -bottom-8 w-48 h-48 rounded-full bg-white/[0.03]"
                />

                <div className="relative z-10 flex h-full flex-col justify-center p-7 sm:p-9 lg:p-10">
                  {/* Öne çıkan rozeti + kategori */}
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-gold-400/40 bg-gold-400/10">
                      <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse-slow" />
                      <span className="text-gold-300 text-xs font-bold tracking-widest uppercase">
                        Öne Çıkan Makale
                      </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border border-white/20 bg-white/10 text-white/90">
                      <span className="w-1.5 h-1.5 rounded-full bg-gold-400" />
                      {featuredMakale.kategori}
                    </span>
                  </div>

                  {/* Başlık */}
                  <h2 className="mt-5 text-xl sm:text-2xl lg:text-3xl font-bold text-white leading-tight tracking-tight text-balance">
                    {featuredMakale.baslik}
                  </h2>

                  {/* Özet */}
                  <p className="mt-3.5 text-white/60 text-sm sm:text-base leading-relaxed line-clamp-3">
                    <TireyiKoru metin={featuredMakale.ozet} />
                  </p>

                  {/* Etiketler */}
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {featuredMakale.etiketler.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-white/10 text-white/60 border border-white/10"
                      >
                        <Tag className="w-2.5 h-2.5" strokeWidth={2} />
                        {tag}
                      </span>
                    ))}
                  </div>

                  {/* Meta + CTA */}
                  <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-5">
                    <div className="flex items-center gap-5 text-sm text-white/50">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4" strokeWidth={1.8} />
                        {featuredMakale.tarih}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4" strokeWidth={1.8} />
                        {featuredMakale.okumaSuresi} dk okuma
                      </span>
                    </div>

                    <Link
                      href={`/makaleler/${featuredMakale.slug}`}
                      className="btn-secondary sm:ml-auto flex-shrink-0 group"
                    >
                      Makaleyi Oku
                      <ArrowRight
                        className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                        strokeWidth={2.5}
                      />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
          )
        }
      >
        {/* ── DİĞER KONFERANS / VİDEO KAYITLARI (birden fazla video varsa) ── */}
        {digerVideolar.length > 0 && (
          <section className="mt-16" aria-labelledby="videolar-heading">
            <div className="flex items-center gap-3 mb-7">
              <span className="w-1 h-6 rounded-full bg-gold-500 inline-block" />
              <h2 id="videolar-heading" className="text-xl font-bold text-slate-800">
                Konferans ve Eğitim Kayıtları
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {digerVideolar.map((v) => (
                <article
                  key={v.videoId}
                  className="flex flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-navy-950 via-navy-900 to-navy-800 p-5 shadow-card ring-1 ring-gold-400/30"
                >
                  <VideoEmbed
                    videoId={v.videoId}
                    title={v.baslik}
                    etiket={v.etiket || "Video"}
                    showTitle={false}
                  />
                  <h3 className="mt-4 text-base font-bold text-white leading-snug">
                    {v.baslik}
                  </h3>
                  {v.aciklama && (
                    <p className="mt-2 flex-1 text-sm text-white/60 leading-relaxed line-clamp-3">
                      <TireyiKoru metin={v.aciklama} />
                    </p>
                  )}
                  <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/10 pt-3">
                    <span className="text-xs font-semibold uppercase tracking-wider text-white/40 truncate">
                      {v.kurum}
                    </span>
                    <a
                      href={`https://www.youtube.com/watch?v=${v.videoId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex flex-shrink-0 items-center gap-1.5 text-sm font-semibold text-gold-300 hover:text-gold-200"
                    >
                      YouTube&apos;da izle
                      <ExternalLink className="w-3.5 h-3.5" strokeWidth={2.2} />
                    </a>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {/* ── BOTTOM CTA BANNER ────────────────────────────────────── */}
        <div className="mt-20 relative overflow-hidden rounded-3xl bg-gradient-to-br from-navy-900 to-navy-700 p-10 lg:p-14 shadow-navy">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 45% 70% at 92% 50%, rgba(200,168,75,0.14) 0%, transparent 60%)",
            }}
          />
          <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
            <div>
              <p className="text-gold-400 text-xs font-bold uppercase tracking-widest mb-3">
                {sayfa.altBanner.ustBaslik}
              </p>
              <h3 className="text-2xl lg:text-3xl font-bold text-white leading-tight">
                {sayfa.altBanner.baslik}
                <span className="block text-white/65 font-medium mt-1 text-xl lg:text-2xl">
                  {sayfa.altBanner.altBaslik}
                </span>
              </h3>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 flex-shrink-0">
              <Link
                href={guvenliBaglanti(sayfa.altBanner.birincilButon.baglanti)}
                className="btn-gold"
              >
                {sayfa.altBanner.birincilButon.metin}
                <ArrowRight className="w-4 h-4" strokeWidth={2.5} />
              </Link>
              <Link
                href={guvenliBaglanti(sayfa.altBanner.ikincilButon.baglanti)}
                className="btn-secondary"
              >
                {sayfa.altBanner.ikincilButon.metin}
              </Link>
            </div>
          </div>
        </div>
      </MakaleFiltresi>
    </div>
  );
}
