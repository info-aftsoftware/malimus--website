"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { Menu, X, Phone, ChevronRight } from "lucide-react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { guvenliBaglanti } from "@/lib/icerik-yardimcilari";
import type { GenelAyarlar, MenuAyarlari } from "@/lib/icerik-turleri";

/* ─────────────────────────────────────────────────────────────── */
/*  Types & Config                                                  */
/* ─────────────────────────────────────────────────────────────── */

interface NavLink {
  label: string;
  href: string;
}

/** Menü adresleri sabittir (sayfa yapısına bağlıdır); yalnızca etiketler panelden değişir. */
function navLinks(m: MenuAyarlari["ustMenu"]): NavLink[] {
  return [
    { label: m.anaSayfa, href: "/" },
    { label: m.hizmetler, href: "/hizmetler" },
    { label: m.mevzuat, href: "/mevzuat" },
    { label: m.makaleler, href: "/makaleler" },
    { label: m.hakkimizda, href: "/hakkimizda" },
    { label: m.iletisim, href: "/iletisim" },
  ];
}

const NAV_LINK_COUNT = 6;


/* ─────────────────────────────────────────────────────────────── */
/*  Framer Motion variants                                         */
/* ─────────────────────────────────────────────────────────────── */

const BEZIER: [number, number, number, number] = [0.4, 0, 0.2, 1];

const mobileMenuVariants: Variants = {
  closed: {
    height: 0,
    opacity: 0,
    transition: { duration: 0.28, ease: BEZIER },
  },
  open: {
    height: "auto",
    opacity: 1,
    transition: { duration: 0.32, ease: BEZIER },
  },
};

const menuItemVariants: Variants = {
  closed: { x: -14, opacity: 0 },
  open: (i: number) => ({
    x: 0,
    opacity: 1,
    transition: {
      delay: i * 0.055 + 0.05,
      duration: 0.25,
      ease: "easeOut" as const,
    },
  }),
};

const footerBlockVariants: Variants = {
  closed: { y: 10, opacity: 0 },
  open: {
    y: 0,
    opacity: 1,
    transition: {
      delay: NAV_LINK_COUNT * 0.055 + 0.1,
      duration: 0.25,
      ease: "easeOut" as const,
    },
  },
};

const iconVariants: Variants = {
  initial: { rotate: -90, opacity: 0, scale: 0.8 },
  animate: {
    rotate: 0,
    opacity: 1,
    scale: 1,
    transition: { duration: 0.18, ease: "easeOut" as const },
  },
  exit: {
    rotate: 90,
    opacity: 0,
    scale: 0.8,
    transition: { duration: 0.15, ease: "easeIn" as const },
  },
};

const backdropVariants: Variants = {
  closed: { opacity: 0, transition: { duration: 0.2 } },
  open: { opacity: 1, transition: { duration: 0.25 } },
};

/* ─────────────────────────────────────────────────────────────── */
/*  Component                                                      */
/* ─────────────────────────────────────────────────────────────── */

export interface NavbarProps {
  genel: GenelAyarlar;
  ustMenu: MenuAyarlari["ustMenu"];
  telefon: string;
  telefonBaglantisi: string;
}

export default function Navbar({
  genel,
  ustMenu,
  telefon,
  telefonBaglantisi,
}: NavbarProps) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const NAV_LINKS = navLinks(ustMenu);
  const PHONE_DISPLAY = telefon;
  const PHONE_HREF = telefonBaglantisi;
  const CTA_HREF = guvenliBaglanti(ustMenu.butonBaglantisi || "/iletisim");

  /* ─── Scroll → shadow / blur ─────────────────────────────── */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ─── Close mobile menu on desktop resize ────────────────── */
  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setMobileOpen(false);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  /* ─── Prevent body scroll when mobile menu is open ──────── */
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  /* ─── Active-link helper ─────────────────────────────────── */
  const isActive = useCallback(
    (href: string): boolean => {
      // Root link: active only on home page
      if (href === "/") return pathname === "/";

      // Other links: active if pathname matches or starts with href
      return pathname === href || pathname.startsWith(href + "/");
    },
    [pathname],
  );

  /* ─── Click handler ──────────────────────────────────────── */
  /**
   * For the root `/` link while on the home page:
   *   → scroll to top smoothly.
   * For everything else: standard Next.js navigation.
   */
  const handleNavClick = useCallback(
    (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
      setMobileOpen(false);
      if (href === "/" && pathname === "/") {
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
      // Otherwise: let Next.js Link handle the navigation.
    },
    [pathname],
  );

  /* ─────────────────────────── RENDER ─────────────────────── */
  return (
    <>
      {/* ════════════════════════════════════════════════════════
          Header bar
      ════════════════════════════════════════════════════════ */}
      <header
        role="banner"
        className={[
          "fixed top-0 left-0 right-0 z-50",
          "transition-all duration-300 ease-out",
          scrolled
            ? "bg-white/95 backdrop-blur-lg shadow-[0_1px_28px_-6px_rgba(14,30,80,0.13),0_1px_4px_rgba(14,30,80,0.05)] border-b border-white/60"
            : "bg-white border-b border-slate-100/70",
        ].join(" ")}
      >
        <div className="section-container">
          <div className="flex items-center justify-between h-16">
            {/* ── LOGO ──────────────────────────────────────── */}
            <Link
              href="/"
              onClick={(e) => handleNavClick(e, "/")}
              className="group flex items-center flex-shrink-0
                         focus-visible:outline-none focus-visible:ring-2
                         focus-visible:ring-gold-500 focus-visible:ring-offset-2
                         rounded-lg py-1"
              aria-label={`Ana sayfaya git – ${genel.kurumAdi}`}
            >
              <Image
                src={genel.logo}
                alt={genel.logoAciklamasi}
                width={280}
                height={140}
                className="flex-shrink-0 h-11 w-auto sm:h-12"
                priority
              />
              {/* Marka adı mobilde de görünür; dar ekranlarda yazı boyutu küçülür. */}
              <span className="ml-2.5 flex min-w-0 flex-col leading-tight sm:ml-3">
                <span className="whitespace-nowrap text-[13px] font-extrabold tracking-tight text-navy-800 min-[360px]:text-[14px] sm:text-[15px]">
                  {genel.markaAdi}
                </span>
                <span className="whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.14em] text-gold-600 min-[360px]:text-[11px] sm:text-[12px] sm:tracking-[0.18em]">
                  {genel.markaAltBasligi}
                </span>
              </span>
            </Link>

            {/* ── DESKTOP NAV ───────────────────────────────── */}
            <nav
              aria-label="Ana navigasyon"
              className="hidden lg:flex items-center gap-0.5"
            >
              {NAV_LINKS.map((link) => {
                const active = isActive(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    aria-current={active ? "page" : undefined}
                    className={[
                      "relative px-4 py-2 rounded-lg text-sm font-medium",
                      "transition-all duration-200 group",
                      "focus-visible:outline-none focus-visible:ring-2",
                      "focus-visible:ring-gold-500 focus-visible:ring-offset-1",
                      active
                        ? "text-navy-700 bg-navy-50"
                        : "text-slate-600 hover:text-navy-700 hover:bg-navy-50/70",
                    ].join(" ")}
                  >
                    {link.label}

                    {/* Animated underline */}
                    <span
                      className={[
                        "absolute bottom-[5px] left-4 right-4 h-[2px] rounded-full",
                        "bg-gold-500 transition-transform duration-200 origin-left",
                        active
                          ? "scale-x-100"
                          : "scale-x-0 group-hover:scale-x-100",
                      ].join(" ")}
                    />
                  </Link>
                );
              })}
            </nav>

            {/* ── DESKTOP RIGHT CLUSTER ─────────────────────── */}
            <div className="hidden lg:flex items-center gap-3">
              {/* Phone */}
              <a
                href={PHONE_HREF}
                className="group flex items-center gap-1.5 text-[12.5px] font-medium
                           text-slate-500 hover:text-navy-700
                           transition-colors duration-200
                           focus-visible:outline-none focus-visible:ring-2
                           focus-visible:ring-gold-500 focus-visible:ring-offset-2
                           rounded-md px-1"
                aria-label={`Bizi arayın: ${PHONE_DISPLAY}`}
              >
                <span
                  className="flex items-center justify-center w-6 h-6 rounded-full
                               bg-gold-50 border border-gold-200
                               group-hover:bg-gold-100 group-hover:border-gold-300
                               transition-colors duration-200 flex-shrink-0"
                >
                  <Phone className="w-3 h-3 text-gold-600" />
                </span>
                <span className="tracking-wide">{PHONE_DISPLAY}</span>
              </a>

              {/* Separator */}
              <div
                className="w-px h-5 bg-slate-200 flex-shrink-0"
                aria-hidden="true"
              />

              {/* CTA – navigates to dedicated appointment page */}
              <Link
                href={CTA_HREF}
                className="btn-primary !text-[13px] !px-5 !py-2.5 !rounded-lg"
              >
                {ustMenu.butonMetni}
              </Link>
            </div>

            {/* ── HAMBURGER ─────────────────────────────────── */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Menüyü kapat" : "Menüyü aç"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              className="lg:hidden relative w-10 h-10 flex items-center justify-center
                         rounded-xl border border-slate-200 bg-white
                         text-slate-600 hover:bg-navy-50 hover:border-navy-200
                         hover:text-navy-700 active:scale-95
                         transition-all duration-200
                         focus-visible:outline-none focus-visible:ring-2
                         focus-visible:ring-gold-500"
            >
              <AnimatePresence mode="wait" initial={false}>
                {mobileOpen ? (
                  <motion.span
                    key="x-icon"
                    variants={iconVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="flex items-center justify-center"
                  >
                    <X className="w-[18px] h-[18px]" />
                  </motion.span>
                ) : (
                  <motion.span
                    key="menu-icon"
                    variants={iconVariants}
                    initial="initial"
                    animate="animate"
                    exit="exit"
                    className="flex items-center justify-center"
                  >
                    <Menu className="w-[18px] h-[18px]" />
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>

        {/* ════════════════════════════════════════════════════════
            Mobile slide-down menu
        ════════════════════════════════════════════════════════ */}
        <AnimatePresence initial={false}>
          {mobileOpen && (
            <motion.div
              id="mobile-menu"
              role="navigation"
              aria-label="Mobil navigasyon"
              key="mobile-menu"
              variants={mobileMenuVariants}
              initial="closed"
              animate="open"
              exit="closed"
              className="overflow-hidden lg:hidden"
            >
              {/* Inner panel */}
              <div className="glass border-t border-white/60 px-4 pt-3 pb-5">
                {/* Nav items */}
                <ul className="space-y-0.5" role="list">
                  {NAV_LINKS.map((link, i) => {
                    const active = isActive(link.href);
                    return (
                      <motion.li
                        key={link.href}
                        custom={i}
                        variants={menuItemVariants}
                        initial="closed"
                        animate="open"
                        exit="closed"
                      >
                        <Link
                          href={link.href}
                          onClick={(e) => handleNavClick(e, link.href)}
                          aria-current={active ? "page" : undefined}
                          className={[
                            "flex items-center justify-between w-full",
                            "px-4 py-3.5 rounded-xl",
                            "text-sm font-medium",
                            "transition-all duration-150 group",
                            "focus-visible:outline-none focus-visible:ring-2",
                            "focus-visible:ring-gold-500 focus-visible:ring-inset",
                            active
                              ? "bg-navy-50 text-navy-700"
                              : "text-slate-700 hover:bg-navy-50/80 hover:text-navy-700 active:bg-navy-100",
                          ].join(" ")}
                        >
                          <span className="flex items-center gap-3">
                            {/* Active dot */}
                            <span
                              className={[
                                "w-1.5 h-1.5 rounded-full flex-shrink-0 transition-all duration-200",
                                active
                                  ? "bg-gold-500 scale-100"
                                  : "bg-slate-300 scale-75 group-hover:scale-100 group-hover:bg-gold-400",
                              ].join(" ")}
                              aria-hidden="true"
                            />
                            {link.label}
                          </span>
                          <ChevronRight
                            className={[
                              "w-4 h-4 flex-shrink-0",
                              "transition-colors duration-150",
                              active
                                ? "text-gold-500"
                                : "text-slate-300 group-hover:text-gold-400",
                            ].join(" ")}
                            aria-hidden="true"
                          />
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>

                {/* Divider + phone + CTA */}
                <motion.div
                  variants={footerBlockVariants}
                  initial="closed"
                  animate="open"
                  exit="closed"
                  className="mt-4 pt-4 border-t border-slate-100/80 space-y-2.5"
                >
                  {/* Phone */}
                  <a
                    href={PHONE_HREF}
                    className="flex items-center justify-center gap-2.5 w-full
                               px-4 py-3 rounded-xl border border-slate-200
                               bg-white/80 text-sm font-medium text-slate-600
                               hover:bg-slate-50 hover:border-slate-300
                               hover:text-navy-700 active:bg-slate-100
                               transition-all duration-150
                               focus-visible:outline-none focus-visible:ring-2
                               focus-visible:ring-gold-500"
                    aria-label={`Bizi arayın: ${PHONE_DISPLAY}`}
                  >
                    <span
                      className="flex items-center justify-center w-7 h-7 rounded-full
                                   bg-gold-50 border border-gold-200 flex-shrink-0"
                    >
                      <Phone className="w-3.5 h-3.5 text-gold-600" />
                    </span>
                    <span className="tracking-wide">{PHONE_DISPLAY}</span>
                  </a>

                  {/* CTA */}
                  <Link
                    href={CTA_HREF}
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full !text-sm !py-3 !rounded-xl justify-center"
                  >
                    {ustMenu.butonMetni}
                  </Link>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ════════════════════════════════════════════════════════
          Backdrop overlay (mobile)
      ════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            key="backdrop"
            variants={backdropVariants}
            initial="closed"
            animate="open"
            exit="closed"
            className="fixed inset-0 z-40 bg-navy-900/25 backdrop-blur-[2px] lg:hidden"
            aria-hidden="true"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>
    </>
  );
}
