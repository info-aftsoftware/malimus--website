"use client";

import { motion, type Variants } from "framer-motion";
import {
  CheckCircle2,
  ArrowRight,
  Info,
  Building2,
  FlaskConical,
  Percent,
  AlertCircle,
} from "lucide-react";

// ─── Types ────────────────────────────────────────────────────────────────────

type CardAccent = "navy" | "gold";

interface Incentive {
  title: string;
  description: string;
  badge: string;
}

interface LawCardData {
  id: string;
  lawNumber: string;
  lawTitle: string;
  badge: string;
  accent: CardAccent;
  description: string;
  incentives: Incentive[];
  ctaText: string;
}

// ─── Static Data ──────────────────────────────────────────────────────────────

const LAW_CARDS: LawCardData[] = [
  {
    id: "kanun-4691",
    lawNumber: "4691 Sayılı Kanun",
    lawTitle: "Teknoloji Geliştirme Bölgeleri Kanunu",
    badge: "Teknokent",
    accent: "navy",
    description:
      "Teknoloji geliştirme bölgelerinde faaliyet gösteren firmalara sağlanan kapsamlı vergi teşvikleri paketi.",
    incentives: [
      {
        title: "Kurumlar Vergisi İstisnası",
        description:
          "Yazılım, tasarım ve Ar-Ge faaliyetlerinden elde edilen kazançlar kurumlar vergisinden tam istisna.",
        badge: "Tam İstisna",
      },
      {
        title: "%100 Gelir Vergisi Stopajı Muafiyeti",
        description:
          "Ar-Ge ve destek personelinin ücretleri üzerinden gelir vergisi stopajı alınmaz.",
        badge: "%100",
      },
      {
        title: "%50 SGK İşveren Payı Desteği",
        description:
          "Ar-Ge personelinin sigorta primi işveren hissesinin yarısı Hazine tarafından karşılanır.",
        badge: "%50",
      },
      {
        title: "KDV İstisnası",
        description: "Yurt içine teslim edilen yazılım ürünleri KDV'den istisnadır.",
        badge: "İstisna",
      },
      {
        title: "Damga Vergisi İstisnası",
        description: "Bölgede yürütülen faaliyetlere ilişkin düzenlenen belgeler.",
        badge: "İstisna",
      },
      {
        title: "Gümrük Vergisi Muafiyeti",
        description: "Ar-Ge projelerinde kullanılacak ithal malzemeler.",
        badge: "Muafiyet",
      },
    ],
    ctaText: "4691 Kapsamında Danışmanlık Al",
  },
  {
    id: "kanun-5746",
    lawNumber: "5746 Sayılı Kanun",
    lawTitle: "Ar-Ge ve Tasarım Faaliyetleri Destek Kanunu",
    badge: "Ar-Ge & Tasarım Merkezi",
    accent: "gold",
    description:
      "Sanayi kuruluşları bünyesindeki Ar-Ge ve Tasarım merkezlerine tanınan geniş kapsamlı vergi ve harcama destekleri.",
    incentives: [
      {
        title: "%100 Ar-Ge İndirimi",
        description:
          "Ar-Ge harcamalarının tamamı kurumlar vergisi matrahından indirilebilir.",
        badge: "%100",
      },
      {
        title: "%50 Artırımlı İndirim Hakkı",
        description:
          "Önceki yıla göre artan Ar-Ge harcamaları için ek indirim imkânı.",
        badge: "+%50",
      },
      {
        title: "%80-%95 GV Stopajı Muafiyeti",
        description:
          "Ar-Ge personeli niteliğine göre kademeli gelir vergisi istisnası.",
        badge: "%80–%95",
      },
      {
        title: "%50 SGK İşveren Payı Desteği",
        description: "Ar-Ge ve destek personelinin sigorta prim desteği.",
        badge: "%50",
      },
      {
        title: "Teknogirişim Sermayesi Desteği",
        description: "500.000 TL'ye kadar hibe destek imkânı.",
        badge: "500K TL",
      },
      {
        title: "Damga Vergisi İstisnası",
        description:
          "Ar-Ge ve tasarım faaliyetlerine ilişkin sözleşme ve belgeler.",
        badge: "İstisna",
      },
    ],
    ctaText: "5746 Kapsamında Danışmanlık Al",
  },
];

// ─── Animation Variants ───────────────────────────────────────────────────────

const EASE_OUT_EXPO = [0.22, 1, 0.36, 1] as [number, number, number, number];

const headerContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.12, delayChildren: 0.05 },
  },
};

const fadeUpVariants: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: EASE_OUT_EXPO },
  },
};

const cardsContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.18, delayChildren: 0.1 },
  },
};

const cardEntryVariants: Variants = {
  hidden: { opacity: 0, y: 44 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.72, ease: EASE_OUT_EXPO },
  },
};

const listContainerVariants: Variants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.07, delayChildren: 0.15 },
  },
};

const listItemVariants: Variants = {
  hidden: { opacity: 0, x: -14 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.45, ease: EASE_OUT_EXPO },
  },
};

// ─── IncentiveItem ────────────────────────────────────────────────────────────

interface IncentiveItemProps {
  incentive: Incentive;
  accent: CardAccent;
}

function IncentiveItem({ incentive, accent }: IncentiveItemProps) {
  const isNavy = accent === "navy";

  return (
    <motion.li
      variants={listItemVariants}
      className="flex items-start gap-3"
    >
      {/* Check icon */}
      <CheckCircle2
        size={17}
        strokeWidth={2.25}
        aria-hidden
        className={[
          "mt-[3px] flex-shrink-0",
          isNavy ? "text-navy-500" : "text-gold-500",
        ].join(" ")}
      />

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 leading-snug mb-[3px]">
          <span className="text-sm font-semibold text-slate-800">
            {incentive.title}
          </span>

          {/* Percentage / amount badge */}
          <span
            className={[
              "inline-flex items-center gap-0.5 px-2 py-[2px] rounded-full",
              "text-[10px] font-black tracking-wide whitespace-nowrap",
              isNavy
                ? "bg-navy-100 text-navy-700 border border-navy-200"
                : "bg-gold-100 text-gold-700 border border-gold-200",
            ].join(" ")}
          >
            <Percent size={8} strokeWidth={3} aria-hidden />
            {incentive.badge}
          </span>
        </div>

        <p className="text-xs leading-relaxed text-slate-500">
          {incentive.description}
        </p>
      </div>
    </motion.li>
  );
}

// ─── LawCard ──────────────────────────────────────────────────────────────────

interface LawCardProps {
  card: LawCardData;
}

function LawCard({ card }: LawCardProps) {
  const isNavy = card.accent === "navy";
  const Icon = isNavy ? Building2 : FlaskConical;

  return (
    <motion.article
      variants={cardEntryVariants}
      whileHover={{
        y: -7,
        transition: { duration: 0.26, ease: [0.22, 1, 0.36, 1] },
      }}
      className={[
        "group relative flex flex-col overflow-hidden rounded-3xl",
        "border bg-white shadow-card hover:shadow-card-hover",
        "transition-shadow duration-300",
        isNavy ? "border-navy-100" : "border-gold-100",
      ].join(" ")}
    >
      {/* ── Hover accent line (left edge) ── */}
      <span
        aria-hidden
        className={[
          "pointer-events-none absolute inset-y-0 left-0 w-[3px] origin-center",
          "scale-y-0 rounded-r-full transition-transform duration-300 ease-in-out",
          "group-hover:scale-y-100",
          isNavy ? "bg-navy-600" : "bg-gold-500",
        ].join(" ")}
      />

      {/* ════════════════════ Card Header ════════════════════ */}
      <div
        className={[
          "relative overflow-hidden px-8 pt-8 pb-7",
          "bg-gradient-to-br",
          isNavy
            ? "from-navy-950 via-navy-800 to-navy-600"
            : "from-gold-900 via-gold-700 to-gold-500",
        ].join(" ")}
      >
        {/* Decorative orbs */}
        <div
          aria-hidden
          className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/[0.05]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-8 -left-8 h-28 w-28 rounded-full bg-white/[0.04]"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute right-16 bottom-4 h-16 w-16 rounded-full bg-white/[0.04]"
        />

        {/* Top row: icon box + badge */}
        <div className="relative flex items-start justify-between gap-3">
          <div
            className={[
              "flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-2xl",
              "ring-1",
              isNavy
                ? "bg-white/10 ring-white/20"
                : "bg-white/15 ring-white/25",
            ].join(" ")}
          >
            <Icon
              size={21}
              strokeWidth={1.75}
              className="text-white"
              aria-hidden
            />
          </div>

          <span
            className={[
              "inline-flex items-center px-3 py-1 rounded-full",
              "text-[11px] font-bold tracking-wide uppercase ring-1 whitespace-nowrap",
              isNavy
                ? "bg-white/10 text-white ring-white/20"
                : "bg-white/15 text-white ring-white/25",
            ].join(" ")}
          >
            {card.badge}
          </span>
        </div>

        {/* Law number + subtitle */}
        <div className="relative mt-5">
          <h3 className="text-[1.65rem] font-black tracking-tight text-white leading-tight">
            {card.lawNumber}
          </h3>
          <p
            className={[
              "mt-1 text-sm font-medium leading-snug",
              isNavy ? "text-navy-200" : "text-amber-100/90",
            ].join(" ")}
          >
            {card.lawTitle}
          </p>
        </div>

        {/* Brief description */}
        <p
          className={[
            "relative mt-3 text-sm leading-relaxed",
            isNavy ? "text-navy-300/90" : "text-amber-50/80",
          ].join(" ")}
        >
          {card.description}
        </p>
      </div>

      {/* ════════════════════ Incentives List ════════════════════ */}
      <div className="flex-1 px-8 py-6">
        <p className="mb-5 text-[10px] font-black uppercase tracking-[0.14em] text-slate-400">
          Teşvik Kalemleri
        </p>

        <motion.ul
          className="flex flex-col gap-[18px]"
          variants={listContainerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-32px" }}
        >
          {card.incentives.map((incentive, idx) => (
            <IncentiveItem key={idx} incentive={incentive} accent={card.accent} />
          ))}
        </motion.ul>
      </div>

      {/* Separator */}
      <div
        className={[
          "mx-8 h-px",
          isNavy ? "bg-navy-100" : "bg-gold-100",
        ].join(" ")}
      />

      {/* ════════════════════ CTA Footer ════════════════════ */}
      <div className="px-8 py-5">
        <a
          href="/iletisim"
          className={[
            "group/cta inline-flex w-full items-center justify-center gap-2",
            "rounded-xl px-5 py-3 text-sm font-semibold",
            "transition-all duration-200 focus-visible:outline-none",
            "focus-visible:ring-2 focus-visible:ring-offset-2",
            isNavy
              ? "bg-navy-600 text-white hover:bg-navy-700 shadow-button focus-visible:ring-navy-500"
              : "bg-gold-500 text-white hover:bg-gold-600 shadow-gold focus-visible:ring-gold-500",
          ].join(" ")}
          aria-label={`${card.ctaText} için iletişime geçin`}
        >
          {card.ctaText}
          <ArrowRight
            size={15}
            strokeWidth={2.25}
            aria-hidden
            className="transition-transform duration-200 group-hover/cta:translate-x-1"
          />
        </a>
      </div>
    </motion.article>
  );
}

// ─── Mevzuat Section ──────────────────────────────────────────────────────────

/**
 * `headingLevel` — bileşen alt sayfada tek başına kullanıldığında 'h1',
 * ana sayfada bir bölüm olarak kullanıldığında (varsayılan) 'h2' olur.
 */
export default function Mevzuat({
  headingLevel = "h2",
}: {
  headingLevel?: "h1" | "h2";
} = {}) {
  const Heading = headingLevel === "h1" ? motion.h1 : motion.h2;

  return (
    <section
      id="mevzuat"
      aria-labelledby="mevzuat-heading"
      className="relative overflow-hidden bg-navy-50 section-padding bg-grid"
    >
      {/* ── Ambient glow — top center ── */}
      <div
        aria-hidden
        className={[
          "pointer-events-none absolute -top-40 left-1/2",
          "h-[500px] w-[900px] -translate-x-1/2",
          "rounded-full bg-white/70 opacity-50 blur-3xl",
        ].join(" ")}
      />

      {/* ── Ambient glow — bottom right ── */}
      <div
        aria-hidden
        className={[
          "pointer-events-none absolute -bottom-28 -right-28",
          "h-96 w-96 rounded-full",
          "bg-gold-100 opacity-45 blur-3xl",
        ].join(" ")}
      />

      {/* ── Ambient glow — bottom left ── */}
      <div
        aria-hidden
        className={[
          "pointer-events-none absolute -bottom-16 -left-16",
          "h-72 w-72 rounded-full",
          "bg-navy-100 opacity-35 blur-3xl",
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
          {/* Badge */}
          <motion.div variants={fadeUpVariants}>
            <span className="badge-navy">
              <Info size={12} strokeWidth={2.5} aria-hidden />
              Yasal Mevzuat & Teşvikler
            </span>
          </motion.div>

          {/* Ana başlık */}
          <Heading
            id="mevzuat-heading"
            variants={fadeUpVariants}
            className="section-title mt-5 max-w-3xl text-balance"
          >
            İki Kanun,{" "}
            <span className="gradient-text">
              Yüzlerce Firmanın Mali Geleceği
            </span>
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
            Türkiye&apos;de teknoloji firmaları için tasarlanmış iki temel mevzuat; onlarca
            vergi istisnası ve teşvik kalemi barındırıyor. Hangi teşvikten ne kadar
            yararlandığınız, doğru yapılanma ve uzman danışmanlıkla doğru orantılıdır.
          </motion.p>
        </motion.div>

        {/* ════════════════════════════════════════
            Dual Law Cards
        ════════════════════════════════════════ */}
        <motion.div
          className="grid grid-cols-1 gap-7 lg:grid-cols-2"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={cardsContainerVariants}
        >
          {LAW_CARDS.map((card) => (
            <LawCard key={card.id} card={card} />
          ))}
        </motion.div>

        {/* ════════════════════════════════════════
            Önemli Hatırlatma — Info Banner
        ════════════════════════════════════════ */}
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-40px" }}
          transition={{ duration: 0.65, ease: EASE_OUT_EXPO, delay: 0.25 }}
          className={[
            "mt-10 flex items-start gap-5 rounded-2xl border p-6",
            "bg-amber-50 border-amber-200",
          ].join(" ")}
          role="note"
          aria-label="Önemli yasal hatırlatma"
        >
          {/* Icon box */}
          <div className="flex-shrink-0">
            <div
              className={[
                "flex h-11 w-11 items-center justify-center rounded-xl",
                "bg-amber-100 ring-1 ring-amber-200",
              ].join(" ")}
            >
              <AlertCircle
                size={20}
                strokeWidth={2}
                className="text-amber-600"
                aria-hidden
              />
            </div>
          </div>

          {/* Text */}
          <div className="flex-1">
            <p className="text-sm font-bold text-amber-900 leading-snug">
              Önemli Hatırlatma
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-amber-800">
              Teknokent (4691) ve Ar-Ge Merkezi (5746) teşviklerinden{" "}
              <strong className="font-semibold text-amber-900">
                aynı anda yararlanmak yasal kısıtlamalara tabidir.
              </strong>{" "}
              Uzman danışmanlık alarak doğru yapılanmayı belirleyin.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
