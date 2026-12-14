"use client";

import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight } from "@phosphor-icons/react";
import { Vurgulu, TireyiKoru } from "@/components/cms/Metin";
import { guvenliBaglanti } from "@/lib/icerik-yardimcilari";
import type { AnaSayfa, Istatistik } from "@/lib/icerik-turleri";

/* ─── Animation ──────────────────────────────────────────── */

const EASE = [0.22, 1, 0.36, 1] as [number, number, number, number];

const fadeUp = {
  hidden: { opacity: 0, y: 16 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE, delay },
  }),
};

/* ─── Types ──────────────────────────────────────────────── */

export interface HeroPortresi {
  foto: string;
  ad: string;
  unvanOneki?: string;
  unvan: string;
  oran?: string;
}

/* ─── Sub-components ─────────────────────────────────────── */

function Portrait({
  src,
  name,
  prefix,
  title,
  zoom = 1,
  shiftY = 0,
  aspect = "4 / 5",
}: {
  src: string;
  name: string;
  /** İsmin önündeki unvan kısaltması (ör. "SMMM"). */
  prefix?: string;
  title: string;
  /** Çerçeveyi değiştirmeden fotoğrafı yakınlaştırır (1 = yakınlaştırma yok). */
  zoom?: number;
  /** Fotoğrafı çerçeve içinde dikeyde kaydırır (yüzde; eksi = yukarı). */
  shiftY?: number;
  /** Çerçeve en/boy oranı. */
  aspect?: string;
}) {
  return (
    <figure className="min-w-0">
      <div
        className="overflow-hidden rounded-md bg-slate-100"
        style={{ aspectRatio: aspect }}
      >
        <img
          src={src}
          alt={name}
          className="h-full w-full object-cover"
          style={{
            objectPosition: "center top",
            transform:
              zoom !== 1 || shiftY !== 0
                ? `scale(${zoom}) translateY(${shiftY}%)`
                : undefined,
            transformOrigin: "50% 30%",
          }}
        />
      </div>
      <figcaption className="mt-3 border-l-2 border-gold-500 pl-3">
        <p className="text-[13px] text-navy-900 sm:text-[15px]">
          {prefix ? `${prefix} ${name}` : name}
        </p>
        <p className="mt-0.5 text-[11px] text-slate-500 sm:text-[13px]">
          {title}
        </p>
      </figcaption>
    </figure>
  );
}

/* ─── Component ──────────────────────────────────────────── */

export default function Hero({
  icerik,
  istatistikler,
  portreler,
}: {
  icerik: AnaSayfa;
  istatistikler: Istatistik[];
  portreler: HeroPortresi[];
}) {
  const reduce = useReducedMotion();
  const initial = reduce ? "visible" : "hidden";

  return (
    <section id="anasayfa" className="relative bg-white">
      <div className="section-container pt-28 pb-14 sm:pt-32 sm:pb-20 lg:pt-40 lg:pb-24">
        <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-16">
          {/* ════════ Sol: mesaj ════════ */}
          <div className="flex flex-col items-center text-center lg:col-span-6 lg:items-start lg:text-left">
            <motion.h1
              variants={fadeUp}
              initial={initial}
              animate="visible"
              custom={0}
              className="max-w-[20ch] font-semibold leading-[1.12] tracking-tight text-navy-900 text-balance"
              style={{ fontSize: "clamp(2rem, 4.4vw, 3.25rem)" }}
            >
              <Vurgulu metin={icerik.baslik} kelimeSonuKirilmasin />
            </motion.h1>

            <motion.p
              variants={fadeUp}
              initial={initial}
              animate="visible"
              custom={0.1}
              className="mt-6 max-w-[52ch] text-base leading-relaxed text-slate-600 sm:text-lg"
            >
              <TireyiKoru metin={icerik.aciklama} />
            </motion.p>

            <motion.div
              variants={fadeUp}
              initial={initial}
              animate="visible"
              custom={0.2}
              className="mt-9 flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:justify-center lg:justify-start"
            >
              <a
                href={guvenliBaglanti(icerik.birincilButon.baglanti)}
                className="group inline-flex items-center justify-center gap-2 rounded-md bg-navy-700 px-6 py-3.5 text-sm text-white transition-colors duration-200 hover:bg-navy-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 active:translate-y-px sm:text-[15px]"
              >
                {icerik.birincilButon.metin}
                <ArrowRight
                  size={16}
                  aria-hidden
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                />
              </a>
              <a
                href={guvenliBaglanti(icerik.ikincilButon.baglanti)}
                className="inline-flex items-center justify-center rounded-md border border-slate-300 px-6 py-3.5 text-sm text-navy-800 transition-colors duration-200 hover:border-navy-700 hover:text-navy-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500 focus-visible:ring-offset-2 active:translate-y-px sm:text-[15px]"
              >
                {icerik.ikincilButon.metin}
              </a>
            </motion.div>

            <motion.ul
              variants={fadeUp}
              initial={initial}
              animate="visible"
              custom={0.3}
              className="mt-10 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-slate-500 lg:justify-start"
            >
              {icerik.guvenRozetleri.map((item, i) => (
                <li key={`${item}-${i}`} className="flex items-center gap-5">
                  {i > 0 && (
                    <span aria-hidden className="h-3.5 w-px bg-slate-300" />
                  )}
                  {item}
                </li>
              ))}
            </motion.ul>
          </div>

          {/* ════════ Sağ: kurucu ortaklar (çapraz) ════════ */}
          <motion.div
            variants={fadeUp}
            initial={initial}
            animate="visible"
            custom={0.15}
            className="lg:col-span-6"
          >
            <div className="mx-auto grid w-full max-w-[600px] grid-cols-[1.4fr_1fr] items-end gap-4 sm:gap-6 lg:mr-0">
              {portreler.map((p) => (
                <Portrait
                  key={p.ad}
                  src={p.foto}
                  name={p.ad}
                  prefix={p.unvanOneki}
                  title={p.unvan}
                  aspect={p.oran || "1 / 1"}
                />
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* ════════ İstatistik şeridi ════════ */}
      <div className="border-t border-slate-200">
        <div className="section-container">
          <dl
            className={`grid ${
              istatistikler.length === 2
                ? "grid-cols-2"
                : istatistikler.length >= 4
                  ? "grid-cols-4"
                  : "grid-cols-3"
            } divide-x divide-slate-200`}
          >
            {istatistikler.map((stat) => (
              <div
                key={`${stat.deger}-${stat.anaSayfaEtiketi}`}
                className="flex flex-col items-center px-2 py-7 text-center sm:py-9"
              >
                <dt className="order-2 mt-1.5 text-xs text-slate-500 sm:text-sm">
                  {stat.anaSayfaEtiketi}
                </dt>
                <dd className="order-1 text-2xl font-semibold tracking-tight text-navy-800 sm:text-4xl">
                  {stat.deger}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
