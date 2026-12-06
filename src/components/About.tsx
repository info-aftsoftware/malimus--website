'use client';

import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react';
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
  /** Fotoğrafın doğal en/boy oranı; kırpma olmaması için kutu bu orana göre çizilir. */
  ratio: number;
  /** Büyük ekranda yanındaki metne göre ölçülen yükseklik (px). */
  height?: number;
  glow: string;
};

function ProfileVisual({ src, alt, ratio, height, glow }: ProfileVisualProps) {
  return (
    <div
      className="relative"
      style={{ width: height ? `min(100%, ${Math.round(height * ratio)}px)` : 'min(100%, 390px)' }}
    >
      <div
        aria-hidden
        className="absolute -inset-3 rounded-[2rem] opacity-30 blur-xl"
        style={{ background: glow }}
      />
      <div
        className="relative w-full overflow-hidden rounded-3xl bg-slate-100 shadow-navy"
        style={{ aspectRatio: String(ratio) }}
      >
        <img src={src} alt={alt} className="h-full w-full object-cover" />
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

/** Büyük ekranda (lg+) verilen elemanın yüksekliğini izler. */
function useLgHeight<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [height, setHeight] = useState<number>();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const update = () => setHeight(mq.matches ? el.offsetHeight : undefined);
    const ro = new ResizeObserver(update);
    ro.observe(el);
    mq.addEventListener('change', update);
    update();
    return () => {
      ro.disconnect();
      mq.removeEventListener('change', update);
    };
  }, []);

  return [ref, height] as const;
}

type ProfileCopyProps = {
  eyebrow: string;
  name: string;
  title: string;
  accent: 'gold' | 'navy';
  children: ReactNode;
  certifications?: string[];
  /** Başlıktan son paragrafa kadarki bloğu ölçmek için. */
  bodyRef?: Ref<HTMLDivElement>;
};

function ProfileCopy({
  eyebrow,
  name,
  title,
  accent,
  children,
  certifications,
  bodyRef,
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
        <div ref={bodyRef}>
          <p className={`text-[11px] font-semibold uppercase tracking-[0.26em] ${accentClasses.eyebrow}`}>
            {eyebrow}
          </p>
          <h3 className="mt-2 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
            {name}
          </h3>
          <p className="mt-1.5 text-sm font-medium text-slate-500">{title}</p>
          <div className="mt-5 max-w-2xl space-y-4 text-justify text-[0.96rem] leading-relaxed text-slate-600 [hyphens:auto] [text-justify:inter-word]">
            {children}
          </div>
        </div>

        {certifications && certifications.length > 0 && (
          <div className="mt-6">
            <ProfileCerts items={certifications} accent={accent} />
          </div>
        )}
      </div>
    </div>
  );
}

function ProfileCerts({
  items,
  accent,
}: {
  items: string[];
  accent: 'gold' | 'navy';
}) {
  const cls =
    accent === 'gold'
      ? {
          eyebrow: 'text-gold-600',
          dot: 'bg-gold-500',
          chip: 'border-gold-200 bg-gold-50/60 text-gold-800',
        }
      : {
          eyebrow: 'text-navy-500',
          dot: 'bg-navy-500',
          chip: 'border-navy-200 bg-navy-50/60 text-navy-800',
        };

  return (
    <div className="max-w-2xl">
      <p className={`text-[11px] font-semibold uppercase tracking-[0.22em] ${cls.eyebrow}`}>
        Ruhsat ve Sertifikalar
      </p>
      <ul className="mt-3 space-y-2">
        {items.map((c) => (
          <li
            key={c}
            className={`flex items-start gap-2 rounded-lg border px-3 py-2 text-[13px] leading-snug ${cls.chip}`}
          >
            <span
              aria-hidden
              className={`mt-1.5 inline-block h-1.5 w-1.5 flex-shrink-0 rounded-full ${cls.dot}`}
            />
            <span>{c}</span>
          </li>
        ))}
      </ul>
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
  const [saadetRef, saadetHeight] = useLgHeight<HTMLDivElement>();
  const [kemalRef, kemalHeight] = useLgHeight<HTMLDivElement>();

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
            className="grid grid-cols-1 items-start gap-9 lg:grid-cols-[minmax(0,1fr)_704px] lg:gap-14"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={containerVariants}
          >
            <div className="flex w-full justify-center lg:justify-start">
              <ProfileVisual
                src="/saadet-durukan-2026.jpg"
                alt="Saadet Durukan"
                ratio={1}
                height={saadetHeight}
                glow="linear-gradient(135deg, rgba(200,168,75,0.4) 0%, rgba(30,58,138,0.3) 100%)"
              />
            </div>

            <motion.div variants={slideInRightVariants}>
              <ProfileCopy
                eyebrow="SMMM"
                name="Saadet DURUKAN"
                title="Kurucu & Yönetici ORTAK"
                accent="gold"
                bodyRef={saadetRef}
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

          <motion.div
            className="grid grid-cols-1 items-start gap-9 lg:grid-cols-[704px_minmax(0,1fr)] lg:gap-14"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            variants={containerVariants}
          >
            <div className="flex w-full justify-center lg:col-start-2 lg:row-start-1 lg:justify-end">
              <ProfileVisual
                src="/kemal-kokden.webp"
                alt="Mali Müşavir Kemal Kökden"
                ratio={1}
                height={kemalHeight}
                glow="linear-gradient(135deg, rgba(30,58,138,0.35) 0%, rgba(200,168,75,0.35) 100%)"
              />
            </div>

            <motion.div variants={slideInRightVariants} className="lg:col-start-1 lg:row-start-1">
              <ProfileCopy
                eyebrow="SMMM"
                name="Kemal KÖKDEN"
                title="Kurucu ORTAK"
                accent="navy"
                bodyRef={kemalRef}
                certifications={[
                  'S.M. Mali Müşavirlik Ruhsatı — 2016',
                  'Muhasebe ve Denetim Yüksek Lisansı',
                ]}
              >
                <p>
                  20 yılı aşkın mesleki kariyerinin 16 yılında uluslararası bir
                  tarım şirketinde Muhasebe Yöneticisi olarak görev yapan Kemal
                  Kökden; tarım, inşaat ve teknoloji geliştirme bölgelerindeki
                  (Teknopark) firmalara üst düzey mali ve idari yönetim
                  tecrübesi sunmaktadır.
                </p>
                <p>
                  Genel ve maliyet muhasebesi, UFRS/IFRS finansal raporlama, dış
                  ticaret, KDV iadesi ile İK, bordro ve iş hukuku süreçlerini
                  bizzat yönetmektedir. 4691 ve 5746 sayılı kanunlar
                  kapsamındaki Ar-Ge/Teknopark teşvikleri ile IPARD, KKYDP ve
                  tarımsal hibe-destek mekanizmalarında uzmanlaşmış olup farklı
                  sektörlerdeki işletmelere muhasebe, finans, vergi ve yönetim
                  danışmanlığı sağlamaktadır.
                </p>
                <p className="text-slate-500">
                  Stratejik muhasebe, finansal yapılanma, vergi optimizasyonu ve
                  yönetim danışmanlığında finansal disiplin, mevzuata tam uyum
                  ve maliyet/teşvik optimizasyonunu merkeze alan kurumsal bir
                  danışmanlık yaklaşımı benimsemektedir.
                </p>
              </ProfileCopy>
            </motion.div>
          </motion.div>

        </div>

        {/* Firma geneli — profillerden ayrı, ofisin tamamına ait bilgiler */}
        <div
          aria-hidden
          className="mt-16 flex items-center gap-4 lg:mt-20"
        >
          <span className="h-px flex-1 bg-gradient-to-r from-transparent to-slate-200" />
          <span className="h-1.5 w-1.5 rotate-45 bg-gold-500" />
          <span className="h-px flex-1 bg-gradient-to-l from-transparent to-slate-200" />
        </div>

        <motion.div
          className="relative mt-10 overflow-hidden rounded-3xl bg-navy-gradient px-6 py-10 text-white shadow-navy sm:px-10 lg:mt-12 lg:px-14 lg:py-12"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-50px' }}
          variants={containerVariants}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-gold-400/20 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-32 -left-20 h-72 w-72 rounded-full bg-navy-400/20 blur-3xl"
          />

          <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-12">
            <motion.div variants={fadeUpVariants}>
              <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-gold-300">
                Firmamız Bir Bakışta
              </p>
              <h3 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl">
                ARGE TEKNOMÜŞAVİR
              </h3>
              <p className="mt-3 max-w-xl text-[0.95rem] leading-relaxed text-white/70">
                Teknokent ve Ar-Ge firmalarına, ekibimizin ortak birikimiyle
                mevzuata tam uyumlu, teşviklerden eksiksiz yararlanan bir mali
                yönetim sunuyoruz.
              </p>
            </motion.div>

            <motion.div variants={fadeUpVariants}>
              <a
                href="/iletisim"
                className="inline-flex items-center gap-2 rounded-xl bg-gold-gradient px-6 py-3.5 text-sm font-bold text-navy-900 shadow-gold transition-transform duration-200 hover:-translate-y-0.5"
              >
                Bizimle Çalışın
                <ArrowRight size={15} aria-hidden />
              </a>
            </motion.div>
          </div>

          <motion.ul
            variants={fadeUpVariants}
            className="relative mt-8 flex flex-wrap gap-2.5"
          >
            {CREDENTIALS.map(({ label, Icon }) => (
              <li
                key={label}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold tracking-wide text-white/85"
              >
                <Icon size={13} className="text-gold-300" aria-hidden />
                {label}
              </li>
            ))}
          </motion.ul>

          <div className="relative mt-8 grid grid-cols-1 border-t border-white/10 sm:grid-cols-3">
            {STATS.map(({ value, label }, i) => (
              <motion.div
                key={label}
                variants={fadeUpVariants}
                className={[
                  'pt-6 sm:pt-7',
                  i > 0 ? 'mt-6 border-t border-white/10 sm:mt-0 sm:border-t-0 sm:border-l sm:pl-8' : '',
                ].join(' ')}
              >
                <p className="text-3xl font-black leading-none tracking-tight text-gold-300 sm:text-4xl">
                  {value}
                </p>
                <p className="mt-2 text-xs font-medium leading-snug text-white/60 sm:text-[13px]">
                  {label}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
