"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Phone,
  CheckCircle2,
  Shield,
  Award,
  TrendingUp,
  Star,
  Users,
  Zap,
} from "lucide-react";

/* ─── Animation Variants ─────────────────────────────────── */

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
      delay,
    },
  }),
};

const slideInRight = {
  hidden: { opacity: 0, x: 48 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 0.9,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
      delay: 0.25,
    },
  },
};

const scaleIn = {
  hidden: { opacity: 0, scale: 0.88 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
      delay,
    },
  }),
};

/* ─── Data ───────────────────────────────────────────────── */

const cardStats: {
  value: string;
  label: string;
  Icon: React.ElementType;
  color: string;
  bg: string;
  border: string;
}[] = [
  {
    value: "50+",
    label: "Aktif Firma",
    Icon: Users,
    color: "text-navy-600",
    bg: "bg-navy-50",
    border: "border-navy-100",
  },
  {
    value: "%100",
    label: "Vergi Uyumu",
    Icon: Shield,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    border: "border-emerald-100",
  },
  {
    value: "23",
    label: "Yıl Tecrübe",
    Icon: Award,
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "border-amber-100",
  },
];

const trustBadges = ["4691 Kanunu", "5746 Kanunu", "TÜRMOB Üyesi"];

const bottomStats: { value: string; label: string; accent?: boolean }[] = [
  { value: "23", label: "Yıl Deneyim", accent: true },
  { value: "50+", label: "Teknokent Firması" },
  { value: "4M₺+", label: "Sağlanan Vergi Tasarrufu", accent: true },
];

const floatingDots: {
  size: number;
  top?: string;
  bottom?: string;
  left?: string;
  right?: string;
  delay: string;
  opacity: number;
  color: string;
}[] = [
  {
    size: 11,
    top: "10%",
    left: "6%",
    delay: "0s",
    opacity: 0.55,
    color: "#1E3A8A",
  },
  {
    size: 7,
    top: "22%",
    right: "4%",
    delay: "1.1s",
    opacity: 0.38,
    color: "#C8A84B",
  },
  {
    size: 14,
    bottom: "28%",
    left: "4%",
    delay: "2s",
    opacity: 0.45,
    color: "#1B3478",
  },
  {
    size: 9,
    bottom: "10%",
    right: "8%",
    delay: "0.6s",
    opacity: 0.32,
    color: "#3B4F9E",
  },
  {
    size: 5,
    top: "50%",
    right: "1%",
    delay: "1.6s",
    opacity: 0.28,
    color: "#C8A84B",
  },
  {
    size: 8,
    top: "68%",
    left: "10%",
    delay: "0.3s",
    opacity: 0.3,
    color: "#1E3A8A",
  },
];

/* ─── Component ──────────────────────────────────────────── */

export default function Hero() {
  return (
    <section
      id="anasayfa"
      className="relative min-h-screen flex flex-col overflow-hidden"
      style={{
        background:
          "linear-gradient(150deg, #EEF4FF 0%, #F3F7FF 30%, #F8FAFF 65%, #FFFFFF 100%)",
      }}
    >
      {/* ── Background Layers ── */}
      <div
        className="absolute inset-0 bg-grid pointer-events-none"
        style={{ opacity: 0.55 }}
      />
      <div
        className="absolute inset-0 bg-dots pointer-events-none"
        style={{ opacity: 0.35 }}
      />

      {/* Gradient orbs */}
      <div
        className="absolute -top-40 -right-40 w-[700px] h-[700px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at center, rgba(30,58,138,0.12) 0%, transparent 68%)",
        }}
      />
      <div
        className="absolute -bottom-28 -left-28 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at center, rgba(200,168,75,0.10) 0%, transparent 70%)",
        }}
      />
      <div
        className="absolute top-1/2 left-1/3 w-[400px] h-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at center, rgba(59,79,158,0.05) 0%, transparent 72%)",
        }}
      />

      {/* ── Main Content ── */}
      <div className="section-container relative z-10 flex-1 flex flex-col justify-center pt-24 pb-10 lg:pt-32 lg:pb-12">
        <div className="grid lg:grid-cols-5 gap-12 xl:gap-20 items-center">
          {/* ════════ LEFT COLUMN (60%) ════════ */}
          <div className="lg:col-span-3 flex flex-col gap-7">
            {/* Badge */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0}
            >
              <span className="badge-navy inline-flex items-center gap-2 py-1.5 px-4 text-xs">
                <Award
                  className="w-3.5 h-3.5 flex-shrink-0"
                  style={{ color: "#C8A84B" }}
                />
                <span className="tracking-wider">
                  4691 &amp; 5746 Sayılı Kanun Uzmanı
                </span>
                <Star
                  className="w-3 h-3 flex-shrink-0 fill-current"
                  style={{ color: "#C8A84B" }}
                />
              </span>
            </motion.div>

            {/* H1 */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.1}
            >
              <h1
                className="font-extrabold tracking-tight leading-[1.08] text-balance text-slate-900"
                style={{ fontSize: "clamp(2.1rem, 4.8vw, 3.6rem)" }}
              >
                Teknokent &amp; Ar-Ge
                <br />
                <span className="gradient-text">Firmalarının</span>
                <br />
                Güvenilir Mali{" "}
                <span
                  className="relative inline-block"
                  style={{
                    color: "#1E3A8A",
                    textDecoration: "underline",
                    textDecorationColor: "rgba(200,168,75,0.45)",
                    textUnderlineOffset: "6px",
                    textDecorationThickness: "3px",
                  }}
                >
                  Danışmanı
                </span>
              </h1>
            </motion.div>

            {/* Sub-text */}
            <motion.p
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.2}
              className="text-base sm:text-lg leading-relaxed text-slate-500 max-w-[580px]"
            >
              Teknoloji Geliştirme Bölgelerindeki ve Ar-Ge Merkezlerindeki
              firmalara özel{" "}
              <strong className="font-semibold text-slate-700">
                vergi teşvikleri
              </strong>
              ,{" "}
              <strong className="font-semibold text-slate-700">
                SGK avantajları
              </strong>{" "}
              ve kapsamlı{" "}
              <strong className="font-semibold text-slate-700">
                mali danışmanlık hizmetleri
              </strong>{" "}
              sunuyoruz.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.3}
              className="flex flex-col sm:flex-row gap-3 sm:items-center"
            >
              <a
                href="/iletisim"
                className="btn-primary group gap-2.5 px-7 py-3.5 text-sm sm:text-base"
                style={{ boxShadow: "0 6px 28px -6px rgba(30,58,138,0.52)" }}
              >
                <Phone className="w-4 h-4 flex-shrink-0" />
                Ücretsiz Danışma Al
                <ArrowRight className="w-4 h-4 flex-shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
              </a>

              <a
                href="/hizmetler"
                className="btn-secondary gap-2 px-7 py-3.5 text-sm sm:text-base"
              >
                Hizmetlerimizi Keşfedin
                <ArrowRight className="w-4 h-4 flex-shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
              </a>
            </motion.div>

            {/* Trust Badges */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0.42}
              className="flex flex-wrap gap-x-6 gap-y-2.5"
            >
              {trustBadges.map((label) => (
                <div key={label} className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0 text-emerald-500" />
                  <span className="text-sm font-medium text-slate-600">
                    {label}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* ════════ RIGHT COLUMN (40%) ════════ */}
          <motion.div
            variants={slideInRight}
            initial="hidden"
            animate="visible"
            className="lg:col-span-2 relative flex items-center justify-center min-h-[480px] sm:min-h-[520px]"
          >
            {/* Morphing decorative blob */}
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[320px] h-[320px] sm:w-[360px] sm:h-[360px] pointer-events-none"
              style={{
                background:
                  "linear-gradient(145deg, #0A1628 0%, #1B3478 45%, #1E3A8A 70%, #3B4F9E 100%)",
                borderRadius: "62% 38% 70% 30% / 52% 61% 39% 48%",
                animation: "blob 9s ease-in-out infinite",
                opacity: 0.18,
                filter: "blur(1px)",
              }}
            />

            {/* Secondary inner glow */}
            <div
              className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[260px] h-[260px] sm:w-[300px] sm:h-[300px] pointer-events-none"
              style={{
                background:
                  "linear-gradient(145deg, #1E3A8A 0%, #C8A84B22 100%)",
                borderRadius: "38% 62% 45% 55% / 58% 42% 58% 42%",
                animation: "blob 12s ease-in-out infinite reverse",
                opacity: 0.1,
              }}
            />

            {/* Floating dots */}
            {floatingDots.map((dot, i) => (
              <div
                key={i}
                className="absolute rounded-full pointer-events-none"
                style={{
                  width: dot.size,
                  height: dot.size,
                  top: dot.top,
                  bottom: dot.bottom,
                  left: dot.left,
                  right: dot.right,
                  opacity: dot.opacity,
                  backgroundColor: dot.color,
                  animation: `float 5s ease-in-out ${dot.delay} infinite`,
                }}
              />
            ))}

            {/* ── Main Glass Card ── */}
            <motion.div
              animate={{ y: [0, -12, 0] }}
              transition={{
                duration: 5.5,
                ease: "easeInOut",
                repeat: Infinity,
              }}
              className="glass relative z-10 rounded-2xl shadow-card-hover border border-white/60 w-full max-w-[310px]"
              style={{
                boxShadow:
                  "0 20px 60px -12px rgba(10,22,40,0.20), 0 4px 16px rgba(10,22,40,0.08)",
              }}
            >
              {/* Card header */}
              <div className="flex items-center justify-between px-5 pt-5 pb-4 border-b border-slate-100/80">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{
                      background: "linear-gradient(135deg,#1E3A8A,#3B4F9E)",
                    }}
                  >
                    <TrendingUp className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-700 leading-none">
                      Portföy Özeti
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Canlı Veri
                    </p>
                  </div>
                </div>
                <span className="flex items-center gap-1.5 text-[10px] font-semibold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Aktif
                </span>
              </div>

              {/* Stats rows */}
              <div className="px-5 py-4 space-y-2.5">
                {cardStats.map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    variants={scaleIn}
                    initial="hidden"
                    animate="visible"
                    custom={0.5 + i * 0.1}
                    className={`flex items-center justify-between p-3 rounded-xl bg-white/75 border ${stat.border}`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center ${stat.bg} border ${stat.border} flex-shrink-0`}
                      >
                        <stat.Icon className={`w-4 h-4 ${stat.color}`} />
                      </div>
                      <span className="text-xs font-medium text-slate-500">
                        {stat.label}
                      </span>
                    </div>
                    <span
                      className={`text-xl font-extrabold tracking-tight ${stat.color}`}
                    >
                      {stat.value}
                    </span>
                  </motion.div>
                ))}
              </div>

              {/* Card footer */}
              <div className="px-5 pb-5 pt-1">
                <div className="flex items-center gap-2 bg-slate-50/80 rounded-xl px-3 py-2.5 border border-slate-100">
                  <Zap
                    className="w-3.5 h-3.5 flex-shrink-0"
                    style={{ color: "#C8A84B" }}
                  />
                  <span className="text-[11px] font-medium text-slate-500">
                    TÜRMOB Onaylı &amp; Lisanslı Danışmanlık
                  </span>
                </div>
              </div>
            </motion.div>

          </motion.div>
        </div>
      </div>

      {/* ════════ BOTTOM STATS BAR ════════ */}
      <motion.div
        initial={{ opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.75,
          delay: 0.6,
          ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
        }}
        className="relative z-10"
      >
        {/* Separator line with gradient */}
        <div
          className="h-px mx-auto"
          style={{
            background:
              "linear-gradient(90deg, transparent 0%, rgba(30,58,138,0.15) 20%, rgba(30,58,138,0.22) 50%, rgba(30,58,138,0.15) 80%, transparent 100%)",
          }}
        />

        <div
          className="bg-white/75 backdrop-blur-sm"
          style={{ borderTop: "1px solid rgba(255,255,255,0.9)" }}
        >
          <div className="section-container py-6 sm:py-7">
            <div className="grid grid-cols-3 gap-6 lg:gap-0">
              {bottomStats.map((stat, i) => (
                <motion.div
                  key={stat.label}
                  variants={fadeUp}
                  initial="hidden"
                  animate="visible"
                  custom={0.7 + i * 0.08}
                  className={`flex flex-col items-center text-center lg:px-6 ${
                    i < 2 ? "lg:border-r lg:border-slate-100" : ""
                  }`}
                >
                  <span
                    className="font-extrabold tracking-tight leading-none"
                    style={{
                      fontSize: "clamp(1.7rem, 3vw, 2.25rem)",
                      color: stat.accent ? "#C8A84B" : "#1E3A8A",
                    }}
                  >
                    {stat.value}
                  </span>
                  <span className="text-xs sm:text-sm font-medium text-slate-500 mt-1.5 leading-tight max-w-[130px]">
                    {stat.label}
                  </span>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}
