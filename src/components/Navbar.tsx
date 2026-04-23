"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { Menu, X, Phone, ChevronRight } from "lucide-react";
import { motion, AnimatePresence, type Variants } from "framer-motion";

/* ─────────────────────────────────────────────────────────────── */
/*  Types & Config                                                  */
/* ─────────────────────────────────────────────────────────────── */

interface NavLink {
  label: string;
  href: string;
}

const NAV_LINKS: NavLink[] = [
  { label: "Ana Sayfa", href: "/" },
  { label: "Hizmetler", href: "/hizmetler" },
  { label: "Mevzuat", href: "/mevzuat" },
  { label: "Makaleler", href: "/makaleler" },
  { label: "Hakkımızda", href: "/hakkimizda" },
  { label: "İletişim", href: "/iletisim" },
];

const PHONE_DISPLAY = "0 533 613 3485";
const PHONE_HREF = "tel:05336133485";
const NAV_HEIGHT = 64; // px — height of the fixed header

/* ─────────────────────────────────────────────────────────────── */
/*  Logo SVG – hex badge with building / circuit icon              */
/* ─────────────────────────────────────────────────────────────── */

function LogoIcon() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="flex-shrink-0 transition-transform duration-300 ease-out group-hover:scale-105"
    >
      {/* ── Hex body ── */}
      <path
        d="M20 2.5 L35.5 11.25 L35.5 28.75 L20 37.5 L4.5 28.75 L4.5 11.25 Z"
        fill="#1E3A8A"
      />
      {/* ── Hex inner ring (gold accent) ── */}
      <path
        d="M20 6.5 L32 13.5 L32 27.5 L20 34.5 L8 27.5 L8 13.5 Z"
        fill="none"
        stroke="#C8A84B"
        strokeWidth="0.9"
        strokeOpacity="0.65"
      />
      {/* ── Pediment / triangle roof ── */}
      <path d="M20 10.5 L27 17 L13 17 Z" fill="#EEF2FF" fillOpacity="0.92" />
      {/* ── Roof ridge accent ── */}
      <line
        x1="13"
        y1="17"
        x2="27"
        y2="17"
        stroke="#C8A84B"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      {/* ── Left pillar ── */}
      <rect
        x="13"
        y="17.5"
        width="3"
        height="8.5"
        rx="0.4"
        fill="#EEF2FF"
        fillOpacity="0.85"
      />
      {/* ── Centre pillar – gold, taller ── */}
      <rect x="18.5" y="14.5" width="3" height="11.5" rx="0.4" fill="#C8A84B" />
      {/* ── Right pillar ── */}
      <rect
        x="24"
        y="17.5"
        width="3"
        height="8.5"
        rx="0.4"
        fill="#EEF2FF"
        fillOpacity="0.85"
      />
      {/* ── Window dots on outer pillars ── */}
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
      {/* ── Centre spark ── */}
      <rect
        x="19.2"
        y="17"
        width="1.6"
        height="1.6"
        rx="0.3"
        fill="#EEF2FF"
        fillOpacity="0.9"
      />
      {/* ── Ground line ── */}
      <line
        x1="11.5"
        y1="26.5"
        x2="28.5"
        y2="26.5"
        stroke="#EEF2FF"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeOpacity="0.8"
      />
      {/* ── Circuit node on gold pillar ── */}
      <circle cx="20" cy="22.5" r="0.9" fill="#EEF2FF" fillOpacity="0.9" />
    </svg>
  );
}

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
      delay: NAV_LINKS.length * 0.055 + 0.1,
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

export default function Navbar() {
  const pathname = usePathname();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  /** Empty string = at top of home page (Ana Sayfa active).
   *  Otherwise holds the id of the visible section, e.g. 'hizmetler'. */
  const [activeSection, setActiveSection] = useState<string>("");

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

  /* ─── Track active section via scroll (home page only) ──── */
  useEffect(() => {
    // On non-home pages there are no in-page sections to track.
    if (pathname !== "/") {
      setActiveSection("");
      return;
    }

    // Collect the section ids coming from hash-style nav links.
    const sectionIds = NAV_LINKS.filter((l) => l.href.startsWith("/#")).map(
      (l) => l.href.slice(2),
    ); // '/#hizmetler' → 'hizmetler'

    const updateActive = () => {
      // The "active" section is the last one whose top edge has
      // been crossed by 35 % of the viewport height.
      const viewMid = window.scrollY + window.innerHeight * 0.35;
      let current = "";

      for (const id of sectionIds) {
        const el = document.getElementById(id);
        if (!el) continue;
        const sectionTop = el.getBoundingClientRect().top + window.scrollY;
        if (viewMid >= sectionTop) current = id;
      }

      setActiveSection(current);
    };

    window.addEventListener("scroll", updateActive, { passive: true });
    updateActive(); // run once on mount / pathname change

    return () => window.removeEventListener("scroll", updateActive);
  }, [pathname]);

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
              aria-label="Ana sayfaya git – Ar-Ge & Teknokent Mali Müşavirlik"
            >
              <Image
                src="/logo.png"
                alt="Ar-Ge & Teknokent Mali Müşavirlik Logo"
                width={280}
                height={140}
                className="flex-shrink-0 h-20 w-auto"
                priority
              />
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
                href="/randevu"
                className="btn-primary !text-[13px] !px-5 !py-2.5 !rounded-lg"
              >
                Randevu Al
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
                    href="/randevu"
                    onClick={() => setMobileOpen(false)}
                    className="btn-primary w-full !text-sm !py-3 !rounded-xl justify-center"
                  >
                    Randevu Al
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
