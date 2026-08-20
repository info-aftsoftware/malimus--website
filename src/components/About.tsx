'use client';

import type { ReactNode } from 'react';
import { motion, type Variants } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Building2,
  FlaskConical,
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
] as const;

// ─── Sub-components ───────────────────────────────────────────────────────────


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
  certifications?: string[];
};

function ProfileCopy({
  eyebrow,
  name,
  accent,
  children,
  certifications,
}: ProfileCopyProps) {
  const accentClasses =
    accent === 'gold'
      ? {
          eyebrow: 'text-gold-600',
          line: 'bg-gold-400',
          dot: 'bg-gold-500',
          chip: 'border-gold-200 bg-gold-50/60 text-gold-800',
        }
      : {
          eyebrow: 'text-navy-500',
          line: 'bg-navy-300',
          dot: 'bg-navy-500',
          chip: 'border-navy-200 bg-navy-50/60 text-navy-800',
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

        {certifications && certifications.length > 0 && (
          <div className="mt-6 max-w-2xl">
            <p className={`text-[11px] font-semibold uppercase tracking-[0.22em] ${accentClasses.eyebrow}`}>
              Ruhsat ve Sertifikalar
            </p>
            <ul className="mt-3 space-y-2">
              {certifications.map((c) => (
                <li
                  key={c}
                  className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-[13px] leading-snug ${accentClasses.chip}`}
                >
                  <span
                    aria-hidden
                    className={`mt-1.5 inline-block h-1.5 w-1.5 flex-shrink-0 rounded-full ${accentClasses.dot}`}
                  />
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * `headingLevel` — bileşen alt sayfada tek başına kullanıldığında 'h1',
 * ana sayfada bir bölüm olarak kullanıldığında (varsayılan) 'h2' olur.
 */
export default function About({
  headingLevel = 'h2',
}: {
  headingLevel?: 'h1' | 'h2';
} = {}) {
  const Heading = headingLevel === 'h1' ? motion.h1 : motion.h2;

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
          <Heading
            id="about-heading"
            variants={fadeUpVariants}
            className="section-title mt-4 max-w-3xl text-balance"
          >
            Teknoparkların{' '}
            <span className="gradient-text">Mali Dünyasına</span>{' '}
            Derin Hakimiyet
          </Heading>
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
                src="/saadet-durukan-new.jpg"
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
                certifications={[
                  'S.M. Mali Müşavirlik Ruhsatı — 2003',
                  'Selçuk Üniversitesi — Muhasebe ve Denetim Yüksek Lisansı',
                  "STK'lar ve Dernekler İçin Mali Mevzuat ve Raporlama Eğitimi",
                  'TMS 41 Tarımsal Faaliyetler ve Tarım Muhasebesi Eğitimi Sertifikası',
                ]}
              >
                <p>
                  Saadet Durukan, 23 yılı aşkın mesleki kariyeri boyunca
                  Türkiye&apos;nin önde gelen teknokentlerinde faaliyet gösteren
                  yazılım, donanım, Ar-Ge ve tasarım firmalarının mali süreçlerini
                  bizzat yönetmiştir. 4691 ve 5746 sayılı kanunların getirdiği
                  karmaşık mevzuat çerçevesinde danışmanlık verdiği firmalara
                  stratejik bir mali güvence sağlamış; vergi istisnası, SGK
                  prim desteği ve gelir vergisi stopajı muafiyeti
                  uygulamalarında sektörde referans bir uzmanlık geliştirmiştir.
                </p>
                <p>
                  Mali müşavirlik kariyerine paralel olarak 20 yılı aşkın süre
                  boyunca tarım sektöründe CFO görevini üstlenmiş; bu süreçte
                  TKDK, IPARD ve Tarım ve Orman Bakanlığı destekleri başta
                  olmak üzere tarımsal hibe ve teşvik programlarının
                  başvurudan ödeme aşamasına kadar olan tüm süreçlerini
                  yürütmüştür. Bu çok sektörlü deneyim, teknopark ve tarım
                  alanındaki hibe mekanizmalarına aynı anda hakim olmasını
                  mümkün kılmıştır.
                </p>
                <p className="text-slate-500">
                  TÜBİTAK, KOSGEB, Sanayi ve Teknoloji Bakanlığı ile Avrupa
                  Birliği destekli hibe programlarında yüzlerce projenin mali
                  yapılandırması ve denetim hazırlığını yürütmüştür. Her yıl
                  değişen teşvik parametrelerini, Hazine ve Maliye Bakanlığı&apos;nın
                  güncel tebliğlerini ve teknokent yönetim şirketlerinin
                  gerekliliklerini yakından takip ederek danışmanlık verdiği
                  firmaların yasal haklarından eksiksiz yararlanmasını
                  sağlamaktadır.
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
          className="mx-auto mt-8 grid max-w-4xl grid-cols-1 gap-4 sm:grid-cols-3"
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
          className="mt-9 flex justify-center"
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
