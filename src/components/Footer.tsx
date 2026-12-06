import Image from "next/image";
import Link from "next/link";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";

/* ─── Constants ──────────────────────────────────────────────────────────── */

const PHONE_DISPLAY = "0 533 613 3485";
const PHONE_HREF = "tel:05336133485";
const WHATSAPP_HREF = "https://wa.me/905336133485";
const EMAIL = "info@teknomusavir.com";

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
            <Link href="/" className="inline-flex items-center group">
              <Image
                src="/logo.png"
                alt="ARGE TEKNOMÜŞAVİR Mali Müşavirlik Logo"
                width={280}
                height={140}
                className="flex-shrink-0 h-12 w-auto"
              />
              <span className="ml-3 flex flex-col leading-tight">
                <span className="text-[15px] font-extrabold tracking-tight text-white">
                  ARGE TEKNOMÜŞAVİR
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-400">
                  Mali Müşavirlik
                </span>
              </span>
            </Link>

            {/* Brand description */}
            <p className="text-white/55 text-sm leading-relaxed max-w-xs">
              4691 ve 5746 Sayılı Kanunlar kapsamında teknoloji firmalarına
              uzman mali müşavirlik hizmetleri.
            </p>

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
                  The Meidan Plaza, Kızıltoprak Mah. Aspendos Bulvarı No:15B,
                  <br />
                  Kat:2 Daire:21, Muratpaşa / Antalya
                  <br />
                  <a
                    href="https://www.google.com/maps/dir/?api=1&destination=The%20Meidan%20Plaza%2C%20K%C4%B1z%C4%B1ltoprak%20Mah.%20Aspendos%20Bulvar%C4%B1%20No%3A15B%2C%20Muratpa%C5%9Fa%2C%20Antalya"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gold-500 hover:text-gold-400 transition-colors"
                  >
                    Yol tarifi al →
                  </a>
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
          style={{ borderTop: "1px solid rgba(255,255,255,0.14)" }}
        >
          <div className="flex flex-col gap-1.5 text-center sm:text-left">
            <p className="text-white/70 text-sm">
              {`© ${year} ARGE TEKNOMÜŞAVİR S.M. Mali Müşavirlik Ltd. Şti. Tüm hakları saklıdır.`}
            </p>
            <p className="text-white/70 text-sm">
              Bu web sitesi{" "}
              <span className="font-semibold text-white">
                AFT Power &amp; Software
              </span>{" "}
              tarafından hazırlanmıştır.
            </p>
          </div>
          <p className="text-white/70 text-sm text-center sm:text-right">
            TÜRMOB Üyesi
          </p>
        </div>
      </div>
      {/* end container */}
    </footer>
  );
}
