"use client";

import { motion, type Variants } from "framer-motion";
import {
  Rocket,
  FlaskConical,
  FileText,
  Users,
  Award,
  Building2,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type IconVariant = "navy" | "gold";

interface Service {
  id: number;
  icon: LucideIcon;
  variant: IconVariant;
  title: string;
  description: string;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const SERVICES: Service[] = [
  {
    id: 1,
    icon: Rocket,
    variant: "navy",
    title: "Teknokent Danışmanlığı",
    description:
      "4691 Sayılı Teknoloji Geliştirme Bölgeleri Kanunu kapsamında firmanızın tüm vergi " +
      "istisnalarından ve teşviklerden tam anlamıyla yararlanmasını sağlıyoruz. Bölge içi " +
      "faaliyetlerin doğru muhasebeleştirilmesinden beyanname süreçlerine kadar eksiksiz " +
      "destek sunuyoruz.",
  },
  {
    id: 2,
    icon: FlaskConical,
    variant: "gold",
    title: "Ar-Ge & Tasarım Merkezi Danışmanlığı",
    description:
      "5746 Sayılı Kanun kapsamındaki Ar-Ge ve Tasarım merkezlerinize özel vergi " +
      "indirimleri, harcama destekleri ve teşvik hesaplamalarını uzman ekibimizle " +
      "yönetiyoruz. Merkez açılışından kapsamlı raporlamaya kadar tüm süreçlerde " +
      "yanınızdayız.",
  },
  {
    id: 3,
    icon: FileText,
    variant: "navy",
    title: "Vergi Planlaması & İstisnaları",
    description:
      "Kurumlar vergisi istisnası, KDV muafiyeti ve damga vergisi istisnası gibi teknokent " +
      "firmalarına özel vergi avantajlarını eksiksiz değerlendirmeniz için stratejik vergi " +
      "planlaması yapıyoruz. Yasal değişiklikleri takip ederek firmanızı daima güncel " +
      "tutuyoruz.",
  },
  {
    id: 4,
    icon: Users,
    variant: "gold",
    title: "Ar-Ge Bordrosu & SGK Teşvikleri",
    description:
      "Ar-Ge personelinin bordrolarında %80-%100 gelir vergisi stopajı muafiyeti ve SGK " +
      "işveren payı teşviklerinin doğru uygulanmasını sağlıyoruz. Hatalı bordrolama " +
      "riskini ortadan kaldırarak firmanızı koruyoruz.",
  },
  {
    id: 5,
    icon: Award,
    variant: "navy",
    title: "TÜBİTAK / KOSGEB Proje Desteği",
    description:
      "TÜBİTAK ve KOSGEB hibe projelerinizin mali raporlarını mevzuata uygun şekilde " +
      "hazırlıyor, denetim süreçlerinde yanınızda yer alıyoruz. Proje bütçe yönetiminden " +
      "harcama belgelerine kadar tam destek sağlıyoruz.",
  },
  {
    id: 6,
    icon: Building2,
    variant: "gold",
    title: "Şirket Kuruluşu & Yapılandırma",
    description:
      "Teknokente girecek firmaların kuruluş süreçlerini, bölge içi yapılanma " +
      "gerekliliklerini ve vergi avantajlarından yararlanmaya başlama adımlarını hızlı ve " +
      "doğru şekilde yönetiyoruz. Sıfırdan doğru yapıyla başlamanızı sağlıyoruz.",
  },
];

// ─── Animation Variants ───────────────────────────────────────────────────────

/** Typed cubic-bezier tuple — avoids `number[]` inference in framer-motion v12 */
const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as [number, number, number, number];

const headerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.13, delayChildren: 0.05 },
  },
};

const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 22 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: EASE_OUT_EXPO },
  },
};

const gridContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.08 },
  },
};

const cardEntryVariants: Variants = {
  hidden: { opacity: 0, y: 36 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: EASE_OUT_EXPO },
  },
};

// ─── ServiceCard ──────────────────────────────────────────────────────────────

interface ServiceCardProps {
  service: Service;
}

function ServiceCard({ service }: ServiceCardProps) {
  const Icon = service.icon;
  const isGold = service.variant === "gold";
  const paddedId = String(service.id).padStart(2, "0");

  return (
    <motion.article
      variants={cardEntryVariants}
      whileHover={{
        y: -6,
        transition: { duration: 0.25, ease: [0.22, 1, 0.36, 1] },
      }}
      className={[
        "group relative flex flex-col gap-5 overflow-hidden",
        "rounded-2xl border border-slate-100 bg-white p-7",
        "shadow-card hover:shadow-card-hover transition-shadow duration-300",
        "cursor-default",
      ].join(" ")}
    >
      {/* ── Left border accent — grows in on hover ── */}
      <span
        aria-hidden
        className={[
          "pointer-events-none absolute inset-y-0 left-0 w-[3px]",
          "origin-center scale-y-0 rounded-r-full bg-navy-600",
          "transition-transform duration-300 ease-in-out group-hover:scale-y-100",
        ].join(" ")}
      />

      {/* ── Top row: icon box + service number ── */}
      <div className="flex items-start justify-between">
        {/* Icon box — alternates between navy and gold */}
        <div
          className={[
            isGold ? "icon-box-gold" : "icon-box-navy",
            "transition-transform duration-300 group-hover:scale-110",
          ].join(" ")}
        >
          <Icon size={21} strokeWidth={1.75} aria-hidden />
        </div>

        {/* Subtle service number watermark */}
        <span
          aria-hidden
          className={[
            "select-none tabular-nums leading-none",
            "text-[2rem] font-black tracking-tight",
            "text-slate-100 transition-colors duration-300",
            "group-hover:text-slate-200",
          ].join(" ")}
        >
          {paddedId}
        </span>
      </div>

      {/* ── Body ── */}
      <div className="flex flex-1 flex-col gap-3">
        <h3 className="text-[1.05rem] font-bold leading-snug tracking-tight text-slate-900">
          {service.title}
        </h3>
        <p className="flex-1 text-sm leading-relaxed text-slate-500">
          {service.description}
        </p>
      </div>

      {/* ── Footer link ── */}
      <div className="border-t border-slate-100 pt-5">
        <a
          href="/iletisim"
          className={[
            "group/link inline-flex w-fit items-center gap-1.5",
            "rounded text-sm font-semibold text-navy-600",
            "transition-colors duration-200 hover:text-gold-600",
            "focus-visible:outline-none focus-visible:ring-2",
            "focus-visible:ring-gold-500 focus-visible:ring-offset-2",
          ].join(" ")}
          aria-label={`${service.title} hakkında detaylı bilgi alın`}
        >
          Detaylı Bilgi
          <ArrowRight
            size={14}
            strokeWidth={2.25}
            aria-hidden
            className="transition-transform duration-200 group-hover/link:translate-x-1"
          />
        </a>
      </div>
    </motion.article>
  );
}

// ─── Services Section ─────────────────────────────────────────────────────────

/**
 * `headingLevel` — bileşen alt sayfada tek başına kullanıldığında 'h1',
 * ana sayfada bir bölüm olarak kullanıldığında (varsayılan) 'h2' olur.
 */
export default function Services({
  headingLevel = "h2",
}: {
  headingLevel?: "h1" | "h2";
} = {}) {
  const Heading = headingLevel === "h1" ? motion.h1 : motion.h2;

  return (
    <section
      id="hizmetler"
      aria-labelledby="services-heading"
      className="relative overflow-hidden bg-white section-padding"
    >
      {/* ── Background: subtle grid texture ── */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-grid opacity-[0.32]"
      />

      {/* ── Decorative radial glow — top center ── */}
      <div
        aria-hidden
        className={[
          "pointer-events-none absolute -top-40 left-1/2",
          "h-96 w-[800px] -translate-x-1/2",
          "rounded-full bg-navy-50 opacity-55 blur-3xl",
        ].join(" ")}
      />

      {/* ── Decorative soft accent — bottom right ── */}
      <div
        aria-hidden
        className={[
          "pointer-events-none absolute -bottom-24 -right-24",
          "h-72 w-72 rounded-full",
          "bg-gold-50 opacity-50 blur-3xl",
        ].join(" ")}
      />

      <div className="section-container relative">
        {/* ════════════════════════════════════════
            Section Header
        ════════════════════════════════════════ */}
        <motion.div
          className="mb-16 flex flex-col items-center text-center"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={headerContainerVariants}
        >
          {/* Gold badge */}
          <motion.div variants={fadeUpVariants}>
            <span className="badge-gold">Hizmetlerimiz</span>
          </motion.div>

          {/* Ana başlık */}
          <Heading
            id="services-heading"
            variants={fadeUpVariants}
            className="section-title mt-5 max-w-3xl text-balance"
          >
            Teknoloji Firmalarına Özel{" "}
            <span className="gradient-text">Kapsamlı Mali Çözümler</span>
          </Heading>

          {/* Gold accent divider */}
          <motion.div variants={fadeUpVariants} className="mt-5">
            <div className="divider" />
          </motion.div>

          {/* Subtitle */}
          <motion.p
            variants={fadeUpVariants}
            className="section-subtitle mx-auto mt-1 text-center"
          >
            4691 ve 5746 Sayılı Kanunlar kapsamında teknokent, Ar-Ge ve Tasarım
            merkezi firmalarına özel; vergi istisnasından SGK teşviklerine, hibe
            projelerinden şirket yapılandırmasına kadar uçtan uca mali
            danışmanlık hizmetleri sunuyoruz.
          </motion.p>
        </motion.div>

        {/* ════════════════════════════════════════
            Cards Grid — 1 → 2 → 3 columns
        ════════════════════════════════════════ */}
        <motion.div
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={gridContainerVariants}
        >
          {SERVICES.map((service) => (
            <ServiceCard key={service.id} service={service} />
          ))}
        </motion.div>

        {/* ════════════════════════════════════════
            Bottom CTA Strip
        ════════════════════════════════════════ */}
        <motion.div
          className="mt-16 flex flex-col items-center gap-4 text-center"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{
            duration: 0.65,
            ease: [0.22, 1, 0.36, 1],
            delay: 0.2,
          }}
        >
          {/* Thin separator line */}
          <div className="mb-2 flex w-full max-w-xs items-center gap-4">
            <div className="h-px flex-1 bg-slate-200" />
            <span className="text-xs font-medium uppercase tracking-widest text-slate-400">
              Hemen Başlayın
            </span>
            <div className="h-px flex-1 bg-slate-200" />
          </div>

          <p className="max-w-md text-sm leading-relaxed text-slate-500">
            Hangi hizmete ihtiyaç duyduğunuzdan emin değil misiniz?
            <br />
            Sizi dinleyip doğru yönlendirmekten memnuniyet duyarız.
          </p>

          <a href="/iletisim" className="btn-primary mt-1">
            Ücretsiz Ön Görüşme Talep Edin
            <ArrowRight size={15} aria-hidden />
          </a>
        </motion.div>
      </div>
    </section>
  );
}
