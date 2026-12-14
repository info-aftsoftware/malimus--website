import Image from "next/image";
import { TireyiKoru } from "@/components/cms/Metin";
import Link from "next/link";
import { Phone, Mail, MapPin, MessageCircle } from "lucide-react";
import { guvenliBaglanti } from "@/lib/icerik-yardimcilari";
import type {
  GenelAyarlar,
  IletisimBilgileri,
  MenuAyarlari,
} from "@/lib/icerik-turleri";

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

export interface FooterProps {
  genel: GenelAyarlar;
  iletisim: IletisimBilgileri;
  altBilgi: MenuAyarlari["altBilgi"];
  hizmetBaglantilari: { etiket: string; baglanti: string }[];
}

export default function Footer({
  genel,
  iletisim,
  altBilgi,
  hizmetBaglantilari,
}: FooterProps) {
  const year = new Date().getFullYear();
  const PHONE_DISPLAY = iletisim.telefon;
  const PHONE_HREF = iletisim.telefonBaglantisi;
  const WHATSAPP_HREF = iletisim.whatsappBaglantisi;
  const EMAIL = iletisim.eposta;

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
                src={genel.logo}
                alt={genel.logoAciklamasi}
                width={280}
                height={140}
                className="flex-shrink-0 h-12 w-auto"
              />
              <span className="ml-3 flex flex-col leading-tight">
                <span className="text-[15px] font-extrabold tracking-tight text-white">
                  {genel.markaAdi}
                </span>
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gold-400">
                  {genel.markaAltBasligi}
                </span>
              </span>
            </Link>

            {/* Brand description */}
            <p className="text-white/55 text-sm leading-relaxed max-w-xs">
              <TireyiKoru metin={altBilgi.aciklama} />
            </p>

            {/* TÜRMOB badge */}
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full
                          border border-gold-500/30"
              style={{ backgroundColor: "rgba(200,168,75,0.12)" }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-gold-500 flex-shrink-0" />
              <span className="text-gold-400 text-xs font-semibold tracking-wide">
                {genel.uyelikRozeti}
              </span>
            </div>
          </div>

          {/* ── Column 2 – Hizmetler ──────────────────────────────────────── */}
          <div>
            <ColHeading>{altBilgi.hizmetlerBasligi}</ColHeading>
            <ul className="space-y-2.5">
              {hizmetBaglantilari.map((s, i) => (
                <FooterLink key={`${s.etiket}-${i}`} href={guvenliBaglanti(s.baglanti)}>
                  {s.etiket}
                </FooterLink>
              ))}
            </ul>
          </div>

          {/* ── Column 3 – Mevzuat ────────────────────────────────────────── */}
          <div>
            <ColHeading>{altBilgi.mevzuatBasligi}</ColHeading>
            <ul className="space-y-2.5">
              {altBilgi.mevzuatBaglantilari.map((l, i) => (
                <FooterLink key={`${l.etiket}-${i}`} href={guvenliBaglanti(l.baglanti)}>
                  {l.etiket}
                </FooterLink>
              ))}
            </ul>
          </div>

          {/* ── Column 4 – İletişim ───────────────────────────────────────── */}
          <div>
            <ColHeading>{altBilgi.iletisimBasligi}</ColHeading>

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
                  {iletisim.adresSatir1}
                  <br />
                  {iletisim.adresSatir2}
                  <br />
                  <a
                    href={iletisim.yolTarifiBaglantisi}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-gold-500 hover:text-gold-400 transition-colors"
                  >
                    {altBilgi.yolTarifiMetni}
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
              {altBilgi.whatsappButonu}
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
              {`© ${year} ${genel.ticariUnvan} ${altBilgi.telifMetni}`}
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
            {genel.uyelikRozeti}
          </p>
        </div>
      </div>
      {/* end container */}
    </footer>
  );
}
