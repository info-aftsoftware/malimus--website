import Image from "next/image";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";

/* ─── Inline brand SVGs (not available in lucide-react v1.x) ─────────────── */

function LinkedInIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
    </svg>
  );
}

function XIcon({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      aria-hidden="true"
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.746l7.73-8.835L1.254 2.25H8.08l4.253 5.622 5.911-5.622zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

/* ─── Constants ──────────────────────────────────────────────────────────── */

const PHONE_DISPLAY = "0 533 613 3485";
const PHONE_HREF = "tel:05336133485";
const WHATSAPP_HREF = "https://wa.me/905336133485";
const EMAIL = "saadet.durukan@argeteknoparkmalimusavirlik.com";

const SERVICES = [
  { label: "Teknokent Danışmanlığı", href: "/hizmetler" },
  { label: "Ar-Ge Merkezi Danışmanlığı", href: "/hizmetler" },
  { label: "Vergi Planlaması", href: "/hizmetler" },
  { label: "Bordrolama & SGK", href: "/hizmetler" },
  { label: "TÜBİTAK Danışmanlığı", href: "/hizmetler" },
  { label: "Şirket Kuruluşu", href: "/hizmetler" },
] as const;

const LEGISLATION = [
  { label: "4691 Sayılı Kanun", href: "/mevzuat" },
  { label: "5746 Sayılı Kanun", href: "/mevzuat" },
  { label: "SGK Teşvikleri", href: "/mevzuat" },
  { label: "KDV İstisnası", href: "/mevzuat" },
  { label: "Damga Vergisi", href: "/mevzuat" },
  { label: "KOSGEB Destekleri", href: "/mevzuat" },
] as const;

/* ─── White/Gold Logo Icon ───────────────────────────────────────────────── */

function FooterLogoIcon() {
  return (
    <svg
      width="42"
      height="42"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="flex-shrink-0"
    >
      {/* Hex body – translucent white fill + white stroke */}
      <path
        d="M20 2.5 L35.5 11.25 L35.5 28.75 L20 37.5 L4.5 28.75 L4.5 11.25 Z"
        fill="rgba(255,255,255,0.10)"
        stroke="rgba(255,255,255,0.28)"
        strokeWidth="0.8"
      />
      {/* Gold inner ring */}
      <path
        d="M20 6.5 L32 13.5 L32 27.5 L20 34.5 L8 27.5 L8 13.5 Z"
        fill="none"
        stroke="#C8A84B"
        strokeWidth="0.9"
        strokeOpacity="0.80"
      />
      {/* Pediment / triangle roof */}
      <path d="M20 10.5 L27 17 L13 17 Z" fill="rgba(255,255,255,0.92)" />
      {/* Roof ridge – gold */}
      <line
        x1="13"
        y1="17"
        x2="27"
        y2="17"
        stroke="#C8A84B"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      {/* Left pillar */}
      <rect
        x="13"
        y="17.5"
        width="3"
        height="8.5"
        rx="0.4"
        fill="rgba(255,255,255,0.82)"
      />
      {/* Centre pillar – gold, taller */}
      <rect x="18.5" y="14.5" width="3" height="11.5" rx="0.4" fill="#C8A84B" />
      {/* Right pillar */}
      <rect
        x="24"
        y="17.5"
        width="3"
        height="8.5"
        rx="0.4"
        fill="rgba(255,255,255,0.82)"
      />
      {/* Window dots on outer pillars */}
      <rect
        x="14"
        y="19.5"
        width="1.8"
        height="1.8"
        rx="0.3"
        fill="#C8A84B"
        fillOpacity="0.75"
      />
      <rect
        x="24.2"
        y="19.5"
        width="1.8"
        height="1.8"
        rx="0.3"
        fill="#C8A84B"
        fillOpacity="0.75"
      />
      {/* Centre spark */}
      <rect
        x="19.2"
        y="17"
        width="1.6"
        height="1.6"
        rx="0.3"
        fill="rgba(255,255,255,0.90)"
      />
      {/* Ground line */}
      <line
        x1="11.5"
        y1="26.5"
        x2="28.5"
        y2="26.5"
        stroke="rgba(255,255,255,0.75)"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      {/* Circuit node */}
      <circle cx="20" cy="22.5" r="0.9" fill="rgba(255,255,255,0.90)" />
    </svg>
  );
}

/* ─── Reusable column link ───────────────────────────────────────────────── */

function FooterLink({
  href,
  children,
}: {
  href: string;
  children: React.ReactNode;
}) {
  return (
    <li>
      <a
        href={href}
        className="flex items-center gap-2.5 text-white/55 text-sm
                   hover:text-gold-400 transition-colors duration-200 group"
      >
        <span
          className="w-1 h-1 rounded-full bg-white/25
                     group-hover:bg-gold-500 transition-colors duration-200 flex-shrink-0"
        />
        {children}
      </a>
    </li>
  );
}

/* ─── Column heading ─────────────────────────────────────────────────────── */

function ColHeading({ children }: { children: React.ReactNode }) {
  return (
    <div className="space-y-3 mb-5">
      <h4 className="text-white font-bold text-xs uppercase tracking-[0.15em]">
        {children}
      </h4>
      <div className="w-8 h-0.5 rounded-full bg-gold-500" />
    </div>
  );
}

/* ─── Footer Component ───────────────────────────────────────────────────── */

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-navy-gradient">
      {/* Ambient radial glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 50% at 10% 10%, rgba(200,168,75,0.07) 0%, transparent 55%)," +
            "radial-gradient(ellipse 50% 60% at 90% 90%, rgba(30,58,138,0.35) 0%, transparent 55%)",
        }}
      />

      {/* Subtle grid overlay */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.018) 1px, transparent 1px)," +
            "linear-gradient(90deg, rgba(255,255,255,0.018) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
        }}
      />

      <div className="section-container relative z-10">
        {/* ── TOP FOUR-COLUMN SECTION ─────────────────────────────────────── */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 xl:gap-12 pt-16 pb-14">
          {/* ── Column 1 – Brand ──────────────────────────────────────────── */}
          <div className="space-y-5 sm:col-span-2 lg:col-span-1">
            {/* Logo lockup */}
            <a href="/" className="inline-flex items-center group">
              <Image
                src="/logo.png"
                alt="Ar-Ge & Teknokent Mali Müşavirlik Logo"
                width={280}
                height={140}
                className="flex-shrink-0 h-20 w-auto"
              />
            </a>

            {/* Brand description */}
            <p className="text-white/55 text-sm leading-relaxed max-w-xs">
              4691 ve 5746 Sayılı Kanunlar kapsamında teknoloji firmalarına
              uzman mali müşavirlik hizmetleri.
            </p>

            {/* Social links */}
            <div className="flex items-center gap-2.5">
              <a
                href="#"
                aria-label="LinkedIn sayfamız"
                className="w-9 h-9 rounded-lg bg-white/[0.08] border border-white/[0.08]
                           hover:bg-white/[0.16] hover:border-white/20
                           flex items-center justify-center transition-all duration-200"
              >
                <LinkedInIcon className="w-4 h-4 text-white/65" />
              </a>
              <a
                href="#"
                aria-label="Twitter / X sayfamız"
                className="w-9 h-9 rounded-lg bg-white/[0.08] border border-white/[0.08]
                           hover:bg-white/[0.16] hover:border-white/20
                           flex items-center justify-center transition-all duration-200"
              >
                <XIcon className="w-3.5 h-3.5 text-white/65" />
              </a>
            </div>

            {/* TÜRMOB badge */}
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full
                          border border-gold-500/30"
              style={{ backgroundColor: "rgba(200,168,75,0.12)" }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-gold-500 flex-shrink-0" />
              <span className="text-gold-400 text-xs font-semibold tracking-wide">
                TÜRMOB Üyesi
              </span>
            </div>
          </div>

          {/* ── Column 2 – Hizmetler ──────────────────────────────────────── */}
          <div>
            <ColHeading>Hizmetler</ColHeading>
            <ul className="space-y-2.5">
              {SERVICES.map((s) => (
                <FooterLink key={s.label} href={s.href}>
                  {s.label}
                </FooterLink>
              ))}
            </ul>
          </div>

          {/* ── Column 3 – Mevzuat ────────────────────────────────────────── */}
          <div>
            <ColHeading>Mevzuat</ColHeading>
            <ul className="space-y-2.5">
              {LEGISLATION.map((l) => (
                <FooterLink key={l.label} href={l.href}>
                  {l.label}
                </FooterLink>
              ))}
            </ul>
          </div>

          {/* ── Column 4 – İletişim ───────────────────────────────────────── */}
          <div>
            <ColHeading>İletişim</ColHeading>

            <ul className="space-y-4">
              {/* Phone */}
              <li>
                <a href={PHONE_HREF} className="flex items-center gap-3 group">
                  <Phone
                    className="w-4 h-4 flex-shrink-0 text-gold-500"
                    strokeWidth={2}
                  />
                  <span
                    className="text-sm font-medium text-white/60
                               group-hover:text-white transition-colors duration-200"
                  >
                    {PHONE_DISPLAY}
                  </span>
                </a>
              </li>

              {/* Email */}
              <li>
                <a
                  href={`mailto:${EMAIL}`}
                  className="flex items-start gap-3 group"
                >
                  <Mail
                    className="w-4 h-4 flex-shrink-0 text-gold-500 mt-0.5"
                    strokeWidth={2}
                  />
                  <span
                    className="text-sm font-medium text-white/60 break-all leading-snug
                               group-hover:text-white transition-colors duration-200"
                  >
                    {EMAIL}
                  </span>
                </a>
              </li>

              {/* Address */}
              <li className="flex items-start gap-3">
                <MapPin
                  className="w-4 h-4 flex-shrink-0 text-gold-500 mt-0.5"
                  strokeWidth={2}
                />
                <span className="text-sm text-white/55 leading-relaxed">
                  Öğretmen Evleri Mah. 922 Sokak No:10,
                  <br />
                  Duran Plaza Kat 2 Daire 12, Konyaaltı / Antalya
                </span>
              </li>
            </ul>

            {/* WhatsApp button */}
            <a
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2.5 mt-5 px-4 py-2.5 rounded-xl
                         bg-green-500 hover:bg-green-600 active:bg-green-700
                         text-white text-sm font-semibold
                         shadow-lg shadow-green-900/30
                         transition-all duration-200 hover:-translate-y-0.5"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={2} />
              WhatsApp&apos;tan Yaz
            </a>
          </div>
        </div>
        {/* end top grid */}

        {/* ── BOTTOM BAR ─────────────────────────────────────────────────── */}
        <div
          className="flex flex-col sm:flex-row items-center justify-between
                      gap-3 py-6"
          style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
        >
          <p className="text-white/38 text-xs text-center sm:text-left">
            © {year} Ar-Ge &amp; Teknokent Mali Müşavirlik. Tüm hakları
            saklıdır.
          </p>
          <p className="text-white/38 text-xs text-center sm:text-right">
            TÜRMOB Üyesi&nbsp;·&nbsp;Sicil No: XXXXX
          </p>
        </div>
      </div>
      {/* end container */}
    </footer>
  );
}
