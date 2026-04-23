'use client';

import { motion, type Variants } from 'framer-motion';
import {
  Bell,
  Zap,
  MessageSquare,
  Layers,
  BookOpen,
  CheckCircle2,
  Calendar,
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

const cardGridVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1, delayChildren: 0.18 },
  },
};

const cardItemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE_OUT_EXPO },
  },
};

// ─── Data ─────────────────────────────────────────────────────────────────────

const EXPERTISE_POINTS = [
  '4691 Sayılı Teknoloji Geliştirme Bölgeleri Kanunu detayları',
  '5746 Sayılı Ar-Ge ve Tasarım Faaliyetleri teşvikleri',
  'Hazine ve Maliye Bakanlığı güncel tebliğleri',
  'Teknokent yönetim şirketi gereklilikleri ve raporlama',
  'TÜBİTAK / KOSGEB hibe süreçleri ve mali raporlama',
  'Ar-Ge personel bordrosu ve SGK teşvik optimizasyonu',
] as const;

interface FeatureCard {
  icon: typeof Bell;
  title: string;
  description: string;
  variant: 'navy' | 'gold';
}

const FEATURE_CARDS: FeatureCard[] = [
  {
    icon: Bell,
    title: 'Proaktif Yaklaşım',
    description:
      'Sorunlar ortaya çıkmadan önce mevzuat değişikliklerini müşterilerimize bildiriyor, ' +
      'onları her zaman bir adım önde tutuyoruz.',
    variant: 'navy',
  },
  {
    icon: Zap,
    title: 'Dijital & Hızlı',
    description:
      'Modern muhasebe yazılımları ve dijital iş akışlarıyla belgelerinize anında erişin, ' +
      'süreçler hız kazansın.',
    variant: 'gold',
  },
  {
    icon: MessageSquare,
    title: 'Şeffaf İletişim',
    description:
      'Her adımda net ve açık bir iletişim anlayışıyla çalışıyoruz; sürprizlere yer ' +
      'yok, her şey planlanmış ve size özel.',
    variant: 'navy',
  },
  {
    icon: Layers,
    title: 'Kapsamlı Hizmet',
    description:
      'Muhasebeden bordro yönetimine, vergi danışmanlığından kuruluş süreçlerine ' +
      'tek çatı altında uçtan uca tam hizmet.',
    variant: 'gold',
  },
];

// ─── WhyUs Section ────────────────────────────────────────────────────────────

export default function WhyUs() {
  return (
    <section
      id="neden-biz"
      aria-labelledby="why-us-heading"
      className="relative overflow-hidden section-padding"
      style={{
        background:
          'linear-gradient(158deg, #EEF2FF 0%, #F4F6FF 45%, #E8EEFF 100%)',
      }}
    >
      {/* ── Background textures ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-grid opacity-[0.22]"
      />

      {/* ── Decorative radial glows ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-48 left-1/3 h-[500px] w-[500px]
                   -translate-x-1/2 rounded-full bg-navy-200/35 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-36 right-1/4 h-96 w-96
                   rounded-full bg-gold-100/55 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute top-1/2 -right-24 h-72 w-72
                   -translate-y-1/2 rounded-full bg-navy-100/40 blur-3xl"
      />

      <div className="section-container relative">

        {/* ════════════════════════════════════════
            Section Header
        ════════════════════════════════════════ */}
        <motion.div
          className="mb-14 flex flex-col items-center text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          variants={containerVariants}
        >
          {/* Badge */}
          <motion.div variants={fadeUpVariants}>
            <span className="badge-navy">Neden Biz?</span>
          </motion.div>

          {/* H2 */}
          <motion.h2
            id="why-us-heading"
            variants={fadeUpVariants}
            className="section-title mt-5 max-w-3xl text-balance"
          >
            Teknokent Mevzuatında{' '}
            <span className="gradient-text">Uzmanlık</span>,{' '}
            Mali Süreçlerde{' '}
            <span className="gradient-text">Mükemmellik</span>
          </motion.h2>

          {/* Divider */}
          <motion.div variants={fadeUpVariants} className="mt-5">
            <div className="divider" />
          </motion.div>

          {/* Subtitle */}
          <motion.p
            variants={fadeUpVariants}
            className="section-subtitle mx-auto mt-2 text-center"
          >
            Sektörün özgün dinamiklerini içselleştirmiş uzman ekibimizle, teknokent
            firmanızın her mali gereksinimini en yüksek standartlarda karşılıyoruz.
          </motion.p>
        </motion.div>

        {/* ════════════════════════════════════════
            Main Two-Column Content
        ════════════════════════════════════════ */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:gap-7">

          {/* ── LEFT: Large feature highlight card ── */}
          <motion.div
            className="relative overflow-hidden rounded-3xl shadow-navy"
            style={{
              background:
                'linear-gradient(148deg, #060D1F 0%, #0A1628 28%, #1B3478 68%, #1E3A8A 100%)',
            }}
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
          >
            {/* Inner grid overlay */}
            <div
              aria-hidden
              className="absolute inset-0"
              style={{
                backgroundImage: `
                  linear-gradient(rgba(200,168,75,0.14) 1px, transparent 1px),
                  linear-gradient(90deg, rgba(200,168,75,0.14) 1px, transparent 1px)
                `,
                backgroundSize: '44px 44px',
              }}
            />

            {/* Radial glows inside card */}
            <div
              aria-hidden
              className="pointer-events-none absolute -top-20 -left-20 h-72 w-72
                         rounded-full bg-navy-500/20 blur-2xl"
            />
            <div
              aria-hidden
              className="pointer-events-none absolute -bottom-20 -right-20 h-72 w-72
                         rounded-full bg-gold-500/10 blur-2xl"
            />

            {/* Corner accent marks */}
            <div
              aria-hidden
              className="absolute top-5 right-5 h-8 w-8 border-t-2 border-r-2
                         border-gold-500/35 rounded-tr-lg"
            />
            <div
              aria-hidden
              className="absolute bottom-5 left-5 h-8 w-8 border-b-2 border-l-2
                         border-gold-500/35 rounded-bl-lg"
            />

            {/* Card body */}
            <div className="relative flex h-full flex-col p-8 lg:p-10">

              {/* Gold icon */}
              <div
                className="mb-7 flex h-14 w-14 flex-shrink-0 items-center justify-center
                           rounded-2xl"
                style={{
                  background:
                    'linear-gradient(135deg, #C8A84B 0%, #FBBF24 100%)',
                  boxShadow: '0 8px 28px -6px rgba(200,168,75,0.55)',
                }}
              >
                <BookOpen size={26} className="text-white" aria-hidden />
              </div>

              {/* Title */}
              <h3 className="text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl">
                Sektöre Özel{' '}
                <span
                  style={{
                    background:
                      'linear-gradient(135deg, #C8A84B 0%, #FBBF24 50%, #FCD34D 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  }}
                >
                  Uzmanlık
                </span>
              </h3>

              {/* Thin gold separator */}
              <div
                className="mt-5 mb-5 h-px w-14 rounded-full opacity-50"
                style={{
                  background:
                    'linear-gradient(90deg, #C8A84B, transparent)',
                }}
              />

              {/* Description */}
              <p className="text-sm leading-relaxed text-navy-200/80">
                Genel muhasebe hizmetlerinden tamamen farklı bir kategori olan teknokent
                mali danışmanlığı, derinlemesine kanun bilgisi ve sahada edinilmiş
                deneyim gerektirmektedir. Biz yalnızca bu alana odaklanarak müşterilerimize
                maksimum değer ve rakipsiz bir avantaj sağlıyoruz.
              </p>

              {/* Bullet points */}
              <ul className="mt-6 flex-1 space-y-3" aria-label="Uzmanlık alanları">
                {EXPERTISE_POINTS.map((point) => (
                  <li key={point} className="flex items-start gap-2.5">
                    <CheckCircle2
                      size={15}
                      className="mt-0.5 flex-shrink-0 text-gold-400"
                      aria-hidden
                    />
                    <span className="text-sm leading-snug text-navy-100/85">
                      {point}
                    </span>
                  </li>
                ))}
              </ul>

              {/* CTA — outlined white button on dark bg */}
              <div className="mt-8 border-t border-white/10 pt-7">
                <a
                  href="#iletisim"
                  className="inline-flex items-center justify-center gap-2 rounded-xl
                             border border-white/20 px-6 py-3 text-sm font-semibold
                             text-white backdrop-blur-sm
                             transition-all duration-200
                             hover:bg-white/10 hover:-translate-y-0.5
                             focus-visible:outline-none focus-visible:ring-2
                             focus-visible:ring-gold-500 focus-visible:ring-offset-2
                             focus-visible:ring-offset-navy-900"
                >
                  Uzman Ekibimizle Tanışın
                  <ArrowRight size={15} aria-hidden />
                </a>
              </div>
            </div>
          </motion.div>

          {/* ── RIGHT: 2×2 grid of smaller feature cards ── */}
          <motion.div
            className="grid grid-cols-1 gap-5 sm:grid-cols-2"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={cardGridVariants}
          >
            {FEATURE_CARDS.map(({ icon: Icon, title, description, variant }) => (
              <motion.article
                key={title}
                variants={cardItemVariants}
                whileHover={{
                  y: -5,
                  transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] },
                }}
                className="group relative flex flex-col gap-4 overflow-hidden
                           rounded-2xl border border-slate-100 bg-white p-6
                           shadow-card hover:shadow-card-hover
                           transition-shadow duration-300 cursor-default"
              >
                {/* Left border accent — grows in on hover */}
                <span
                  aria-hidden
                  className={[
                    'pointer-events-none absolute inset-y-0 left-0 w-[3px]',
                    'origin-center scale-y-0 rounded-r-full',
                    variant === 'gold' ? 'bg-gold-gradient' : 'bg-navy-gradient',
                    'transition-transform duration-300 ease-in-out group-hover:scale-y-100',
                  ].join(' ')}
                />

                {/* Icon box */}
                <div
                  className={[
                    'transition-transform duration-300 group-hover:scale-110',
                    variant === 'gold' ? 'icon-box-gold' : 'icon-box-navy',
                  ].join(' ')}
                >
                  <Icon size={20} strokeWidth={1.75} aria-hidden />
                </div>

                {/* Text */}
                <div className="flex flex-1 flex-col gap-2">
                  <h4 className="text-[0.95rem] font-bold leading-snug tracking-tight text-slate-900">
                    {title}
                  </h4>
                  <p className="flex-1 text-sm leading-relaxed text-slate-500">
                    {description}
                  </p>
                </div>

                {/* Hover arrow indicator */}
                <div className="border-t border-slate-100 pt-3">
                  <ArrowRight
                    size={15}
                    aria-hidden
                    className={[
                      'transition-all duration-200 group-hover:translate-x-1',
                      variant === 'gold'
                        ? 'text-gold-300 group-hover:text-gold-600'
                        : 'text-navy-200 group-hover:text-navy-600',
                    ].join(' ')}
                  />
                </div>
              </motion.article>
            ))}
          </motion.div>
        </div>

        {/* ════════════════════════════════════════
            Bottom CTA Banner
        ════════════════════════════════════════ */}
        <motion.div
          className="relative mt-14 overflow-hidden rounded-3xl shadow-navy"
          style={{
            background:
              'linear-gradient(135deg, #060D1F 0%, #0A1628 25%, #1B3478 65%, #1E3A8A 100%)',
          }}
          initial={{ opacity: 0, y: 36 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-40px' }}
          transition={{ duration: 0.72, ease: EASE_OUT_EXPO, delay: 0.12 }}
        >
          {/* Dots pattern overlay */}
          <div
            aria-hidden
            className="absolute inset-0 bg-dots opacity-[0.14]"
          />

          {/* Glows */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-14 left-1/4 h-40 w-72
                       rounded-full bg-navy-400/30 blur-2xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-10 right-1/3 h-32 w-56
                       rounded-full bg-gold-500/15 blur-2xl"
          />

          {/* Corner accents */}
          <div
            aria-hidden
            className="absolute top-4 right-4 h-8 w-8 border-t-2 border-r-2
                       border-gold-500/30 rounded-tr-lg"
          />
          <div
            aria-hidden
            className="absolute bottom-4 left-4 h-8 w-8 border-b-2 border-l-2
                       border-gold-500/30 rounded-bl-lg"
          />

          {/* Banner content */}
          <div
            className="relative flex flex-col items-center justify-between gap-6 px-8
                       py-10 text-center sm:flex-row sm:text-left lg:px-14"
          >
            {/* Left: icon + text */}
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-center">
              <div
                className="flex h-13 w-13 flex-shrink-0 items-center justify-center
                           rounded-2xl"
                style={{
                  width: '3.25rem',
                  height: '3.25rem',
                  background:
                    'linear-gradient(135deg, #C8A84B 0%, #FBBF24 100%)',
                  boxShadow: '0 8px 24px -6px rgba(200,168,75,0.50)',
                }}
              >
                <Calendar size={22} className="text-white" aria-hidden />
              </div>
              <div>
                <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-400/80">
                  Ücretsiz Ön Görüşme
                </p>
                <p className="text-lg font-bold leading-snug text-white sm:text-xl">
                  Teknokent firmanız için ücretsiz ön görüşme talep edin
                </p>
              </div>
            </div>

            {/* Right: CTA button */}
            <a
              href="#iletisim"
              className="btn-gold flex-shrink-0 whitespace-nowrap px-7 py-3.5"
            >
              Hemen Randevu Al
              <ArrowRight size={15} aria-hidden />
            </a>
          </div>
        </motion.div>

      </div>
    </section>
  );
}
