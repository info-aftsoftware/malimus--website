'use client';

import Image from 'next/image';
import type { ReactNode } from 'react';
import { motion, type Variants } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Building2,
  FlaskConical,
  Shield,
  ArrowRight,
} from 'lucide-react';

// ─── Constants ────────────────────────────────────────────────────────────────

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as [number, number, number, number];

// ─── Animation Variants ───────────────────────────────────────────────────────

const containerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.11, delayChildren: 0.05 },
  },
};

const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 28 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: EASE_OUT_EXPO },
  },
};

const slideInLeftVariants: Variants = {
  hidden: { opacity: 0, x: -44 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.8, ease: EASE_OUT_EXPO },
  },
};

const slideInRightVariants: Variants = {
  hidden: { opacity: 0, x: 44 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.8, ease: EASE_OUT_EXPO },
  },
};

// ─── Data ─────────────────────────────────────────────────────────────────────

const CREDENTIALS = [
  {
    label: 'TÜRMOB Üyesi',
    Icon: CheckCircle2,
    pill: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    iconColor: 'text-emerald-500',
  },
  {
    label: '23 Yıl Deneyim',
    Icon: Clock,
    pill: 'bg-navy-50 text-navy-700 border-navy-200',
    iconColor: 'text-navy-500',
  },
  {
    label: '4691 Uzmanı',
    Icon: Building2,
    pill: 'bg-gold-50 text-gold-700 border-gold-200',
    iconColor: 'text-gold-600',
  },
  {
    label: '5746 Uzmanı',
    Icon: FlaskConical,
    pill: 'bg-gold-50 text-gold-700 border-gold-200',
    iconColor: 'text-gold-600',
  },
] as const;

const STATS = [
  { value: '50+', label: 'Hizmet Verilen Teknokent Firması' },
  { value: '4M₺+', label: 'Sağlanan Yıllık Vergi Tasarrufu' },
  { value: '23',   label: 'Yıllık Mesleki Deneyim' },
  { value: '%98',  label: 'Müşteri Memnuniyet Oranı' },
] as const;

// ─── Sub-components ───────────────────────────────────────────────────────────

/** Abstract geometric SVG overlay inside the hero image placeholder */
function ImageGeometry() {
  return (
    <svg
      aria-hidden
      className="absolute inset-0 h-full w-full opacity-[0.07]"
      xmlns="http://www.w3.org/2000/svg"
      preserveAspectRatio="none"
    >
      {/* Diagonal cross */}
      <line x1="0"   y1="0"   x2="100%" y2="100%" stroke="#C8A84B" strokeWidth="1" />
      <line x1="100%" y1="0" x2="0"   y2="100%" stroke="#C8A84B" strokeWidth="0.6" />
      {/* Midlines */}
      <line x1="50%" y1="0"   x2="50%" y2="100%" stroke="#C8A84B" strokeWidth="0.6" />
      <line x1="0"   y1="50%" x2="100%" y2="50%" stroke="#C8A84B" strokeWidth="0.6" />
      {/* Quarter marks */}
      <line x1="25%" y1="0"   x2="25%" y2="100%" stroke="#C8A84B" strokeWidth="0.3" />
      <line x1="75%" y1="0"   x2="75%" y2="100%" stroke="#C8A84B" strokeWidth="0.3" />
      <line x1="0"   y1="25%" x2="100%" y2="25%" stroke="#C8A84B" strokeWidth="0.3" />
      <line x1="0"   y1="75%" x2="100%" y2="75%" stroke="#C8A84B" strokeWidth="0.3" />
    </svg>
  );
}

// ─── About Section ────────────────────────────────────────────────────────────

function LegacyAbout() {
  return (
    <section
      id="hakkimizda"
      aria-labelledby="about-heading"
      className="relative overflow-hidden bg-white section-padding"
    >
      {/* ── Background textures ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-grid opacity-[0.28]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-36 -right-36 h-[500px] w-[500px]
                   rounded-full bg-navy-50 opacity-60 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-28 -left-28 h-80 w-80
                   rounded-full bg-gold-50 opacity-50 blur-3xl"
      />

      <div className="section-container relative">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16">

          {/* ══════════════════════════════════════════════════════════
              LEFT COLUMN — Visual / Image side
          ══════════════════════════════════════════════════════════ */}
          <motion.div
            className="flex flex-col items-center gap-8 lg:items-start"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={slideInLeftVariants}
          >
            <div className="flex w-full max-w-[420px] flex-col items-center gap-6 lg:items-start">
            {/* ── Main image placeholder ── */}
            <div className="relative w-full">

              {/* Outer glow ring */}
              <div
                aria-hidden
                className="absolute -inset-3 rounded-[2rem] opacity-30 blur-xl"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(200,168,75,0.4) 0%, rgba(30,58,138,0.3) 100%)',
                }}
              />

              {/* Main image */}
              <div className="relative w-full aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-slate-50 via-white to-navy-50 shadow-navy">
                <Image
                  src="/hakkimizda.png"
                  alt="Ar-Ge ve Teknokent Mali Müşavirlik"
                  fill
                  className="object-contain p-4 sm:p-5"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                {/* Corner bracket accents */}
                <div
                  aria-hidden
                  className="absolute top-4 right-4 h-8 w-8 border-t-2 border-r-2
                             border-gold-500/70 rounded-tr-lg z-10"
                />
                <div
                  aria-hidden
                  className="absolute bottom-4 left-4 h-8 w-8 border-b-2 border-l-2
                             border-gold-500/70 rounded-bl-lg z-10"
                />
              </div>

              {/* ── Floating "SMMM Ruhsatlı" card ── */}
              <motion.div
                aria-label="SMMM Ruhsatlı yetki belgesi"
                className="glass absolute -bottom-5 -right-4 sm:-right-8 flex items-center
                           gap-2.5 rounded-2xl border border-white/60 px-4 py-3 shadow-card"
                animate={{ y: [0, -9, 0] }}
                transition={{
                  duration: 5.5,
                  ease: 'easeInOut',
                  repeat: Infinity,
                }}
              >
                <div
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center
                             rounded-xl shadow-navy"
                  style={{
                    background:
                      'linear-gradient(135deg, #0A1628 0%, #1B3478 100%)',
                  }}
                >
                  <Shield size={17} className="text-gold-400" aria-hidden />
                </div>
                <div>
                  <p className="mb-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-400 leading-none">
                    Yetki Belgesi
                  </p>
                  <p className="text-sm font-bold leading-none text-navy-800">
                    SMMM Ruhsatlı
                  </p>
                </div>
              </motion.div>

              {/* Accent glow — top-left of the card */}
              <div
                aria-hidden
                className="pointer-events-none absolute -top-4 -left-4 h-28 w-28
                           rounded-full bg-gold-400/20 blur-2xl"
              />
            </div>

            </div>
          </motion.div>

          {/* ══════════════════════════════════════════════════════════
              RIGHT COLUMN — Text content
          ══════════════════════════════════════════════════════════ */}
          <motion.div
            className="flex flex-col"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={containerVariants}
          >
            {/* ── Small badge ── */}
            <motion.div variants={fadeUpVariants}>
              <span className="badge-navy">Hakkımızda</span>
            </motion.div>

            {/* ── H2 heading ── */}
            <motion.h2
              id="about-heading"
              variants={fadeUpVariants}
              className="section-title mt-4 max-w-xl text-balance"
            >
              Teknoparkların{' '}
              <span className="gradient-text">Mali Dünyasına</span>{' '}
              Derin Hakimiyet
            </motion.h2>

            {/* ── Gold divider ── */}
            <motion.div variants={fadeUpVariants} className="mt-4">
              <div className="divider" />
            </motion.div>

            <motion.div
              variants={fadeUpVariants}
              className="relative mt-7 overflow-hidden rounded-2xl border border-gold-200/70 bg-white/90 px-6 py-5 shadow-card backdrop-blur"
            >
              <span
                aria-hidden
                className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-gold-400/70 to-transparent"
              />
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-gold-600">
                    Kurucu
                  </p>
                  <p className="mt-1 text-2xl font-extrabold tracking-tight text-navy-800">
                    Saadet Durukan
                  </p>
                </div>
                <span className="w-fit rounded-full border border-gold-200 bg-gold-50 px-3 py-1 text-[11px] font-semibold text-gold-700">
                  SMMM
                </span>
              </div>
              <p className="mt-4 text-sm font-medium leading-relaxed text-slate-500">
                Teknopark ve Ar-Ge firmalarının mali süreçlerinde mevzuat, teşvik ve uyum
                alanlarını bütüncül yaklaşımla yöneten uzman mali müşavir.
              </p>
              <div
                aria-hidden
                className="mt-4 h-0.5 w-14 rounded-full bg-gold-400"
              />
            </motion.div>

            {/* ── Bio paragraph 1 ── */}
            <motion.p
              variants={fadeUpVariants}
              className="mt-6 text-[0.96rem] leading-relaxed text-slate-600"
            >
              15 yılı aşkın mesleki deneyimle, Türkiye'nin önde gelen teknokentlerinde faaliyet
              gösteren yazılım, donanım ve Ar-Ge firmalarının mali süreçlerini yönetiyoruz.
              4691 ve 5746 sayılı kanunların getirdiği karmaşık mevzuata olan derin
              hakimiyetimiz, müşterilerimize rakipsiz bir avantaj sunmaktadır.
            </motion.p>

            {/* ── Bio paragraph 2 ── */}
            <motion.p
              variants={fadeUpVariants}
              className="mt-4 text-[0.96rem] leading-relaxed text-slate-500"
            >
              Her yıl değişen teşvik parametrelerini, Hazine ve Maliye Bakanlığı'nın güncel
              tebliğlerini ve teknokent yönetim şirketlerinin gerekliliklerini yakından takip
              ederek, firmalarınızın tüm yasal haklarından tam anlamıyla yararlanmasını
              sağlıyoruz.
            </motion.p>

            {/* ── Credential badges / pills ── */}
            <motion.div
              className="mt-7 grid w-full grid-cols-2 gap-2 sm:grid-cols-4"
              variants={containerVariants}
            >
              {CREDENTIALS.map(({ label, Icon, pill, iconColor }) => (
                <motion.span
                  key={label}
                  variants={fadeUpVariants}
                  className={[
                    'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border px-2.5 py-2',
                    'text-center text-[11px] font-semibold tracking-wide shadow-sm sm:text-[10px] xl:text-[11px]',
                    pill,
                  ].join(' ')}
                >
                  <Icon size={13} className={iconColor} aria-hidden />
                  {label}
                </motion.span>
              ))}
            </motion.div>

            {/* ── Key stats — 2×2 grid ── */}
            <motion.div
              className="mt-8 grid grid-cols-2 gap-4"
              variants={containerVariants}
            >
              {STATS.map(({ value, label }) => (
                <motion.div
                  key={label}
                  variants={fadeUpVariants}
                  className="group relative overflow-hidden rounded-2xl border border-slate-100
                             bg-white p-5 shadow-card transition-all duration-300
                             hover:-translate-y-0.5 hover:shadow-card-hover"
                >
                  {/* Left accent bar — slides in on hover */}
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-y-0 left-0 w-[3px]
                               origin-center scale-y-0 rounded-r-full bg-navy-gradient
                               transition-transform duration-300 ease-in-out
                               group-hover:scale-y-100"
                  />

                  {/* Value */}
                  <p
                    className="text-2xl font-black leading-none tracking-tight text-navy-700"
                  >
                    {value}
                  </p>

                  {/* Label */}
                  <p className="mt-1.5 text-xs font-medium leading-snug text-slate-500">
                    {label}
                  </p>
                </motion.div>
              ))}
            </motion.div>

            {/* ── CTA button ── */}
            <motion.div variants={fadeUpVariants} className="mt-8">
              <a href="/iletisim" className="btn-primary">
                Bizimle Çalışın
                <ArrowRight size={15} aria-hidden />
              </a>
            </motion.div>
          </motion.div>

        </div>

        <motion.div
          className="mt-12 grid grid-cols-1 items-center gap-10 border-t border-slate-100 pt-10 lg:grid-cols-[0.95fr_1.05fr] lg:gap-16"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={containerVariants}
        >
          <motion.div
            variants={slideInLeftVariants}
            className="flex w-full max-w-[420px] flex-col items-center gap-6 justify-self-center lg:justify-self-start"
          >
            <div className="relative w-full">
              <div
                aria-hidden
                className="absolute -inset-3 rounded-[2rem] opacity-30 blur-xl"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(30,58,138,0.32) 0%, rgba(200,168,75,0.34) 100%)',
                }}
              />

              <div className="relative w-full aspect-square rounded-3xl overflow-hidden bg-gradient-to-br from-slate-50 via-white to-navy-50 shadow-navy">
                <Image
                  src="/tufan-telemen.jpg"
                  alt="Tufan Telemen"
                  fill
                  className="object-contain p-3 sm:p-4"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <div
                  aria-hidden
                  className="absolute top-4 right-4 h-8 w-8 border-t-2 border-r-2
                             border-gold-500/70 rounded-tr-lg z-10"
                />
                <div
                  aria-hidden
                  className="absolute bottom-4 left-4 h-8 w-8 border-b-2 border-l-2
                             border-gold-500/70 rounded-bl-lg z-10"
                />
              </div>

              <motion.div
                aria-label="Ar-Ge süreçleri danışmanlığı"
                className="glass absolute -bottom-5 -right-4 sm:-right-8 flex items-center
                           gap-2.5 rounded-2xl border border-white/60 px-4 py-3 shadow-card"
                animate={{ y: [0, -9, 0] }}
                transition={{
                  duration: 5.5,
                  ease: 'easeInOut',
                  repeat: Infinity,
                  delay: 0.5,
                }}
              >
                <div
                  className="flex h-10 w-10 flex-shrink-0 items-center justify-center
                             rounded-xl shadow-navy"
                  style={{
                    background:
                      'linear-gradient(135deg, #0A1628 0%, #1B3478 100%)',
                  }}
                >
                  <Building2 size={17} className="text-gold-400" aria-hidden />
                </div>
                <div>
                  <p className="mb-0.5 text-[10px] font-medium uppercase tracking-wider text-slate-400 leading-none">
                    Uygulama Desteği
                  </p>
                  <p className="text-sm font-bold leading-none text-navy-800">
                    Ar-Ge Süreçleri
                  </p>
                </div>
              </motion.div>

              <div
                aria-hidden
                className="pointer-events-none absolute -top-4 -left-4 h-28 w-28
                           rounded-full bg-gold-400/20 blur-2xl"
              />
            </div>
          </motion.div>

          <motion.div
            variants={slideInRightVariants}
            className="flex flex-col"
          >
            <span className="badge-navy w-fit">Ekip</span>
            <h3 className="mt-4 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              Saha ve Uygulama Süreçlerinde Güçlü Takip
            </h3>
            <div className="mt-4">
              <div className="divider" />
            </div>
            <div className="relative mt-7 overflow-hidden rounded-2xl border border-gold-200/70 bg-white/90 px-6 py-5 shadow-card backdrop-blur">
              <span
                aria-hidden
                className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-gold-400/70 to-transparent"
              />
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-navy-500">
                    Teknopark ve Ar-Ge Danışmanı
                  </p>
                  <p className="mt-1 text-2xl font-extrabold tracking-tight text-navy-800">
                    Tufan Telemen
                  </p>
                </div>
                <span className="w-fit rounded-full border border-navy-100 bg-navy-50 px-3 py-1 text-[11px] font-semibold text-navy-700">
                  Operasyonel Destek
                </span>
              </div>
              <p className="mt-4 text-[0.96rem] leading-relaxed text-slate-600">
                Mali süreç takibi, teşvik uygulamaları ve saha operasyonlarında firmalara
                düzenli, uygulanabilir ve sonuç odaklı destek sağlar.
              </p>
              <p className="mt-4 text-[0.96rem] leading-relaxed text-slate-500">
                Teknokent süreçlerinde belge akışı, uygulama kontrolü ve müşteri koordinasyonu
                tarafında ekiplerin hızlı ve doğru ilerlemesine katkı sunar.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {['Süreç Takibi', 'Teşvik Uygulamaları', 'Müşteri Koordinasyonu'].map((label) => (
                  <span
                    key={label}
                    className="rounded-full border border-navy-100 bg-navy-50 px-3 py-1.5 text-xs font-semibold text-navy-700"
                  >
                    {label}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}

type ProfileVisualProps = {
  src: string;
  alt: string;
  imageClassName?: string;
  glow: string;
};

function ProfileVisual({
  src,
  alt,
  imageClassName = 'object-contain p-3 sm:p-4',
  glow,
}: ProfileVisualProps) {
  return (
    <div
      className="relative max-w-[390px]"
      style={{ width: 'min(100%, 390px)' }}
    >
      <div
        aria-hidden
        className="absolute -inset-3 rounded-[2rem] opacity-30 blur-xl"
        style={{ background: glow }}
      />
      <div
        className="relative w-full overflow-hidden rounded-3xl bg-gradient-to-br from-slate-50 via-white to-navy-50 shadow-navy"
        style={{ aspectRatio: '4 / 5' }}
      >
        <img
          src={src}
          alt={alt}
          className={`h-full w-full ${imageClassName}`}
        />
        <div
          aria-hidden
          className="absolute top-4 right-4 h-8 w-8 rounded-tr-lg border-t-2 border-r-2 border-gold-500/70"
        />
        <div
          aria-hidden
          className="absolute bottom-4 left-4 h-8 w-8 rounded-bl-lg border-b-2 border-l-2 border-gold-500/70"
        />
      </div>
    </div>
  );
}

type ProfileCopyProps = {
  eyebrow: string;
  name: string;
  accent: 'gold' | 'navy';
  children: ReactNode;
};

function ProfileCopy({
  eyebrow,
  name,
  accent,
  children,
}: ProfileCopyProps) {
  const accentClasses =
    accent === 'gold'
      ? {
          eyebrow: 'text-gold-600',
          line: 'bg-gold-400',
        }
      : {
          eyebrow: 'text-navy-500',
          line: 'bg-navy-300',
        };

  return (
    <div className="relative">
      <span
        aria-hidden
        className={`absolute left-0 top-1 hidden h-24 w-0.5 rounded-full ${accentClasses.line} lg:block`}
      />
      <div className="lg:pl-8">
        <p className={`text-[11px] font-semibold uppercase tracking-[0.26em] ${accentClasses.eyebrow}`}>
          {eyebrow}
        </p>
        <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
          {name}
        </h3>
        <div className="mt-5 max-w-2xl space-y-4 text-[0.96rem] leading-relaxed text-slate-600">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function About() {
  return (
    <section
      id="hakkimizda"
      aria-labelledby="about-heading"
      className="relative overflow-hidden bg-white section-padding"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-grid opacity-[0.22]"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -top-36 -right-36 h-[500px] w-[500px] rounded-full bg-navy-50 opacity-60 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-28 -left-28 h-80 w-80 rounded-full bg-gold-50 opacity-50 blur-3xl"
      />

      <div className="section-container relative">
        <motion.div
          className="max-w-4xl"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={containerVariants}
        >
          <motion.div variants={fadeUpVariants}>
            <span className="badge-navy">Hakkımızda</span>
          </motion.div>
          <motion.h2
            id="about-heading"
            variants={fadeUpVariants}
            className="section-title mt-4 max-w-3xl text-balance"
          >
            Teknoparkların{' '}
            <span className="gradient-text">Mali Dünyasına</span>{' '}
            Derin Hakimiyet
          </motion.h2>
          <motion.div variants={fadeUpVariants} className="mt-4">
            <div className="divider" />
          </motion.div>
          <motion.p
            variants={fadeUpVariants}
            className="mt-6 max-w-3xl text-[0.98rem] leading-relaxed text-slate-600"
          >
            Teknopark ve Ar-Ge firmalarının mali süreçlerinde mevzuat, teşvik,
            belge akışı ve uygulama takibini birlikte ele alan; uzmanlık ve
            operasyonel disiplini aynı akışta sunan bir danışmanlık yapısı kuruyoruz.
          </motion.p>
        </motion.div>

        <div className="mt-12 space-y-12 lg:mt-14 lg:space-y-14">
          <motion.div
            className="grid grid-cols-1 items-center gap-9 lg:grid-cols-[390px_minmax(0,1fr)] lg:gap-14"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={containerVariants}
          >
            <div className="justify-self-center lg:justify-self-start">
              <ProfileVisual
                src="/hakkimizda.png"
                alt="Saadet Durukan"
                imageClassName="object-contain p-3 sm:p-4"
                glow="linear-gradient(135deg, rgba(200,168,75,0.4) 0%, rgba(30,58,138,0.3) 100%)"
              />
            </div>

            <motion.div variants={slideInRightVariants}>
              <ProfileCopy
                eyebrow="Kurucu"
                name="Saadet Durukan"
                accent="gold"
              >
                <p>
                  15 yılı aşkın mesleki deneyimle, Türkiye'nin önde gelen
                  teknokentlerinde faaliyet gösteren yazılım, donanım ve Ar-Ge
                  firmalarının mali süreçlerini yönetiyoruz.
                </p>
                <p className="text-slate-500">
                  Her yıl değişen teşvik parametrelerini, Hazine ve Maliye
                  Bakanlığı'nın güncel tebliğlerini ve teknokent yönetim
                  şirketlerinin gerekliliklerini yakından takip ederek firmaların
                  yasal haklarından eksiksiz yararlanmasını sağlıyoruz.
                </p>
              </ProfileCopy>
            </motion.div>
          </motion.div>

          <motion.div
            className="grid grid-cols-1 items-center gap-9 border-t border-slate-100 pt-10 lg:grid-cols-[390px_minmax(0,1fr)] lg:gap-14"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={containerVariants}
          >
            <div className="justify-self-center lg:justify-self-start">
              <ProfileVisual
                src="/tufan-telemen.jpg"
                alt="Tufan Telemen"
                imageClassName="object-contain p-3 sm:p-4"
                glow="linear-gradient(135deg, rgba(30,58,138,0.32) 0%, rgba(200,168,75,0.34) 100%)"
              />
            </div>

            <motion.div variants={slideInRightVariants}>
              <ProfileCopy
                eyebrow="Mali Müşavir"
                name="Tufan Telemen"
                accent="navy"
              >
                <p>
                  Teknopark ve Ar-Ge firmalarının mali süreçlerinde uygulamaya dönük,
                  düzenli ve sonuç odaklı müşavirlik desteği sağlar.
                </p>
                <p className="text-slate-500">
                  Teşvik süreçleri, belge akışı ve müşteri koordinasyonu tarafında
                  ekiplerin hızlı, doğru ve mevzuata uyumlu ilerlemesine katkı sunar.
                </p>
              </ProfileCopy>
            </motion.div>
          </motion.div>
        </div>

        <motion.div
          className="mt-12 grid grid-cols-2 gap-3 sm:grid-cols-4"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          variants={containerVariants}
        >
          {CREDENTIALS.map(({ label, Icon, pill, iconColor }) => (
            <motion.span
              key={label}
              variants={fadeUpVariants}
              className={[
                'inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border px-2.5 py-2',
                'text-center text-[11px] font-semibold tracking-wide shadow-sm sm:text-[10px] xl:text-[11px]',
                pill,
              ].join(' ')}
            >
              <Icon size={13} className={iconColor} aria-hidden />
              {label}
            </motion.span>
          ))}
        </motion.div>

        <motion.div
          className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          variants={containerVariants}
        >
          {STATS.map(({ value, label }) => (
            <motion.div
              key={label}
              variants={fadeUpVariants}
              className="group relative overflow-hidden rounded-2xl border border-slate-100 bg-white p-5 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <span
                aria-hidden
                className="pointer-events-none absolute inset-y-0 left-0 w-[3px] origin-center scale-y-0 rounded-r-full bg-navy-gradient transition-transform duration-300 ease-in-out group-hover:scale-y-100"
              />
              <p className="text-2xl font-black leading-none tracking-tight text-navy-700">
                {value}
              </p>
              <p className="mt-1.5 text-xs font-medium leading-snug text-slate-500">
                {label}
              </p>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          className="mt-9"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          variants={fadeUpVariants}
        >
          <a href="/iletisim" className="btn-primary">
            Bizimle Çalışın
            <ArrowRight size={15} aria-hidden />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
