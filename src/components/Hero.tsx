"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Phone,
  CheckCircle2,
  Award,
  Star,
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

const team: {
  name: string;
  role: string;
  img: string;
  dot: string;
  tag: string;
  tagCls: string;
}[] = [
  {
    name: "Saadet Durukan",
    role: "Kurucu · Mali Müşavir",
    img: "/saadet-durukan-new.jpg",
    dot: "#C8A84B",
    tag: "23 Yıl Deneyim",
    tagCls: "bg-gold-50 text-gold-700 border-gold-200",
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
      className="relative flex flex-col overflow-hidden"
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
      <div className="section-container relative z-10 flex flex-col justify-center pt-20 pb-12 sm:pt-24 sm:pb-16 lg:min-h-screen lg:pt-32 lg:pb-28">
        <div className="grid gap-8 sm:gap-10 lg:grid-cols-5 lg:gap-12 xl:gap-20 items-center">
          {/* ════════ LEFT COLUMN (60%) ════════ */}
          <div className="lg:col-span-3 flex flex-col items-center gap-5 text-center sm:gap-6 lg:items-start lg:text-left lg:gap-7">
            {/* Badge */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              animate="visible"
              custom={0}
            >
              <span className="badge-navy inline-flex max-w-full items-center justify-center gap-2 py-1.5 px-3 text-[11px] sm:px-4 sm:text-xs">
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
                className="mx-auto max-w-[18ch] font-extrabold tracking-tight leading-[1.08] text-balance text-slate-900 sm:max-w-[20ch] lg:mx-0 lg:max-w-none"
                style={{ fontSize: "clamp(1.95rem, 9vw, 3.6rem)" }}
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
              className="max-w-[580px] text-base leading-relaxed text-slate-500 sm:text-lg"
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
              className="flex w-full max-w-sm flex-col gap-3 sm:max-w-none sm:flex-row sm:items-center lg:w-auto"
            >
              <a
                href="/iletisim"
                className="btn-primary group w-full justify-center gap-2.5 px-5 py-3.5 text-sm sm:w-auto sm:px-7 sm:text-base"
                style={{ boxShadow: "0 6px 28px -6px rgba(30,58,138,0.52)" }}
              >
                <Phone className="w-4 h-4 flex-shrink-0" />
                Ücretsiz Danışma Al
                <ArrowRight className="w-4 h-4 flex-shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
              </a>

              <a
                href="/hizmetler"
                className="btn-secondary w-full justify-center gap-2 px-5 py-3.5 text-sm sm:w-auto sm:px-7 sm:text-base"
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
              className="flex flex-wrap justify-center gap-x-4 gap-y-2.5 sm:gap-x-6 lg:justify-start"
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
            className="lg:col-span-2 relative flex items-center justify-center min-h-[340px] sm:min-h-[430px] lg:min-h-[520px]"
          >
            {/* Morphing decorative blob */}
            <div
              className="absolute w-[250px] h-[250px] sm:w-[330px] sm:h-[330px] lg:w-[360px] lg:h-[360px] pointer-events-none"
              style={{
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)",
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
              className="absolute w-[205px] h-[205px] sm:w-[270px] sm:h-[270px] lg:w-[300px] lg:h-[300px] pointer-events-none"
              style={{
                left: "50%",
                top: "50%",
                transform: "translate(-50%, -50%)",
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

            {/* ── Founder Duo — Side by Side ── */}
            <div className="relative z-10 w-full max-w-[320px] sm:max-w-[400px]">
              {/* Credential pill */}
              <motion.div
                variants={scaleIn}
                initial="hidden"
                animate="visible"
                custom={0.3}
                className="glass mx-auto mb-5 flex w-fit items-center gap-2 rounded-full border border-white/60 px-3 py-2 sm:mb-6 sm:px-4"
                style={{ boxShadow: "0 8px 24px -8px rgba(10,22,40,0.20)" }}
              >
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[11px] font-semibold text-slate-600">
                  Kurucu · TÜRMOB Onaylı
                </span>
              </motion.div>

              <div className="flex items-start justify-center gap-3 min-[360px]:gap-4 sm:gap-5">
                {/* Founder */}
                <motion.div
                  variants={scaleIn}
                  initial="hidden"
                  animate="visible"
                  custom={0.4}
                  className="w-[200px] flex-shrink-0 min-[360px]:w-[220px] sm:w-[260px]"
                >
                  <motion.div
                    animate={{ y: [0, -11, 0] }}
                    transition={{
                      duration: 5.5,
                      ease: "easeInOut",
                      repeat: Infinity,
                    }}
                    className="relative overflow-hidden rounded-2xl border border-white/70"
                    style={{
                      aspectRatio: "3 / 4",
                      boxShadow: "0 22px 54px -14px rgba(10,22,40,0.32)",
                    }}
                  >
                    <img
                      src={team[0].img}
                      alt={team[0].name}
                      className="h-full w-full object-cover"
                      style={{ objectPosition: "center top" }}
                    />
                    <div
                      aria-hidden
                      className="absolute inset-x-0 bottom-0 h-1/2"
                      style={{
                        background:
                          "linear-gradient(to top, rgba(10,22,40,0.92) 0%, rgba(10,22,40,0.35) 45%, transparent 100%)",
                      }}
                    />
                    <div
                      aria-hidden
                      className="absolute top-3 right-3 h-6 w-6 rounded-tr-lg border-t-2 border-r-2 border-gold-400/80"
                    />
                    <div className="absolute inset-x-0 bottom-0 p-3.5">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-gold-300">
                        Kurucu · SMMM
                      </p>
                      <p className="mt-0.5 text-base font-extrabold leading-tight text-white">
                        {team[0].name}
                      </p>
                    </div>
                  </motion.div>
                </motion.div>
              </div>
            </div>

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
            <div className="grid grid-cols-3 gap-2 sm:gap-6 lg:gap-0">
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
