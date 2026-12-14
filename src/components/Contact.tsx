'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import { TireyiKoru } from "@/components/cms/Metin";
import { motion } from 'framer-motion';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  MessageCircle,
  CheckCircle2,
  Send,
  Loader2,
  Navigation,
} from 'lucide-react';
import { Vurgulu } from '@/components/cms/Metin';
import type { IletisimBilgileri, IletisimSayfasi } from '@/lib/icerik-turleri';

/* ─── Animation Variants ─────────────────────────────────────────────────── */

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (delay: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: EASE, delay },
  }),
};

const slideInLeft = {
  hidden: { opacity: 0, x: -36 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.85, ease: EASE, delay: 0.15 },
  },
};


const staggerContainer = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.3 },
  },
};

const cardReveal = {
  hidden: { opacity: 0, y: 18 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: EASE },
  },
};

/* ─── Constants ──────────────────────────────────────────────────────────── */

const CONTACT_ENDPOINT =
  process.env.NEXT_PUBLIC_CONTACT_ENDPOINT ??
  (process.env.NODE_ENV === 'development' ? '/api/contact/' : '/contact.php');

/* ─── Form State Type ────────────────────────────────────────────────────── */

interface FormState {
  name:    string;
  company: string;
  phone:   string;
  email:   string;
  subject: string;
  message: string;
  botcheck: string;
}

const INITIAL_FORM: FormState = {
  name:    '',
  company: '',
  phone:   '',
  email:   '',
  subject: '',
  message: '',
  botcheck: '',
};

/* ─── Small helper ───────────────────────────────────────────────────────── */

function FieldLabel({
  htmlFor,
  children,
  required = false,
}: {
  htmlFor: string;
  children: React.ReactNode;
  required?: boolean;
}) {
  return (
    <label
      htmlFor={htmlFor}
      className="block text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1.5"
    >
      {children}
      {required && <span className="text-red-400 ml-0.5">*</span>}
    </label>
  );
}

/* ─── Contact Component ──────────────────────────────────────────────────── */

/**
 * `headingLevel` — bileşen alt sayfada tek başına kullanıldığında 'h1',
 * ana sayfada bir bölüm olarak kullanıldığında (varsayılan) 'h2' olur.
 */
export default function Contact({
  headingLevel = 'h2',
  icerik,
  iletisim,
  ticariUnvan,
}: {
  headingLevel?: 'h1' | 'h2';
  icerik: IletisimSayfasi;
  iletisim: IletisimBilgileri;
  ticariUnvan: string;
}) {
  const Heading = headingLevel === 'h1' ? motion.h1 : motion.h2;
  const PHONE_DISPLAY = iletisim.telefon;
  const PHONE_HREF = iletisim.telefonBaglantisi;
  const WHATSAPP_HREF = iletisim.whatsappBaglantisi;
  const EMAIL = iletisim.eposta;
  const form_ = icerik.form;

  const [form,    setForm]    = useState<FormState>(INITIAL_FORM);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  function handleChange(
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? 'Bir hata oluştu.');
      }
      setSuccess(true);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Bir hata oluştu.');
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setForm(INITIAL_FORM);
    setSuccess(false);
  }

  return (
    <section id="iletisim" className="bg-white section-padding">
      <div className="section-container">

        {/* ── Section Header ─────────────────────────────────────────────── */}
        <motion.div
          className="text-center mb-14"
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
        >
          <motion.span variants={fadeUp} custom={0} className="badge-gold mb-4 inline-flex">
            {icerik.rozet}
          </motion.span>

          <Heading variants={fadeUp} custom={0.1} className="section-title mt-3">
            <Vurgulu metin={icerik.baslik} sinif="gradient-text-gold" />
          </Heading>

          <motion.p variants={fadeUp} custom={0.2} className="section-subtitle mx-auto">
            <TireyiKoru metin={icerik.aciklama} />
          </motion.p>

          <motion.div variants={fadeUp} custom={0.25} className="divider mx-auto" />
        </motion.div>

        {/* ── Two-Column Layout ───────────────────────────────────────────── */}
        <div className="grid lg:grid-cols-2 gap-10 xl:gap-14 items-start">

          {/* ═══════════════════════════════════════════════════════════════ */}
          {/*  LEFT COLUMN – Contact Form                                     */}
          {/* ═══════════════════════════════════════════════════════════════ */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={slideInLeft}
          >
            <div className="bg-white rounded-2xl border border-slate-100 shadow-card p-7 sm:p-8">

              {/* Form title */}
              <div className="flex items-center gap-3 mb-7">
                <span className="icon-box-navy w-10 h-10 rounded-xl text-sm">
                  <Send className="w-4 h-4" />
                </span>
                <h3 className="text-xl font-bold text-slate-900">{form_.baslik}</h3>
              </div>

              {/* ── Success State ── */}
              {success ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.5, ease: EASE }}
                  className="flex flex-col items-center text-center py-12 gap-4"
                >
                  <div className="w-16 h-16 rounded-full bg-green-50 flex items-center justify-center ring-4 ring-green-100">
                    <CheckCircle2 className="w-8 h-8 text-green-500" />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-slate-900 mb-2">
                      {form_.basariBasligi}
                    </h4>
                    <p className="text-slate-500 text-sm leading-relaxed max-w-xs mx-auto">
                      {form_.basariMetni}
                    </p>
                  </div>
                  <button onClick={handleReset} className="btn-secondary mt-2 text-sm px-5 py-2.5">
                    {form_.yeniMesajButonu}
                  </button>
                </motion.div>

              ) : (

                /* ── Form ── */
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <input
                    type="text"
                    name="botcheck"
                    value={form.botcheck}
                    onChange={handleChange}
                    className="hidden"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                  />

                  {/* Row 1 – Name & Company */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <FieldLabel htmlFor="name" required>Ad Soyad</FieldLabel>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Ad Soyad"
                        value={form.name}
                        onChange={handleChange}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="company">Firma / Teknokent</FieldLabel>
                      <input
                        id="company"
                        name="company"
                        type="text"
                        autoComplete="organization"
                        placeholder="Firma Adı / Teknokent"
                        value={form.company}
                        onChange={handleChange}
                        className="input-field"
                      />
                    </div>
                  </div>

                  {/* Row 2 – Phone & Email */}
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <FieldLabel htmlFor="phone" required>Telefon</FieldLabel>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        required
                        autoComplete="tel"
                        placeholder="05xx xxx xx xx"
                        value={form.phone}
                        onChange={handleChange}
                        className="input-field"
                      />
                    </div>
                    <div>
                      <FieldLabel htmlFor="email" required>E-posta</FieldLabel>
                      <input
                        id="email"
                        name="email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="ornek@firma.com"
                        value={form.email}
                        onChange={handleChange}
                        className="input-field"
                        suppressHydrationWarning
                      />
                    </div>
                  </div>

                  {/* Subject */}
                  <div>
                    <FieldLabel htmlFor="subject">Konu</FieldLabel>
                    <select
                      id="subject"
                      name="subject"
                      value={form.subject}
                      onChange={handleChange}
                      className="input-field"
                      style={{ appearance: 'auto' }}
                    >
                      <option value="">Konu Seçin</option>
                      {form_.konular.map((opt, i) => (
                        <option key={`${opt}-${i}`} value={opt}>{opt}</option>
                      ))}
                    </select>
                  </div>

                  {/* Message */}
                  <div>
                    <FieldLabel htmlFor="message">Mesaj</FieldLabel>
                    <textarea
                      id="message"
                      name="message"
                      rows={4}
                      placeholder="Mesajınız..."
                      value={form.message}
                      onChange={handleChange}
                      className="input-field resize-none"
                    />
                  </div>

                  {/* Error message */}
                  {error && (
                    <p className="text-sm text-red-500 bg-red-50 border border-red-100 rounded-xl px-4 py-3">
                      {error}
                    </p>
                  )}

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary w-full justify-center py-3.5 text-base
                               disabled:opacity-70 disabled:cursor-not-allowed
                               disabled:[transform:none]"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Gönderiliyor...</span>
                      </>
                    ) : (
                      <>
                        <span>{form_.gonderButonu}</span>
                        <span aria-hidden="true">→</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>

            {/* Below-form CTA */}
            {!success && (
              <p className="text-center text-sm text-slate-500 mt-5">
                {form_.telefonOnMetni}{' '}
                <a
                  href={PHONE_HREF}
                  className="font-bold text-navy-600 hover:text-gold-500 transition-colors duration-200"
                >
                  {PHONE_DISPLAY}
                </a>
              </p>
            )}
          </motion.div>

          {/* ═══════════════════════════════════════════════════════════════ */}
          {/*  RIGHT COLUMN – Contact Info                                    */}
          {/* ═══════════════════════════════════════════════════════════════ */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            variants={staggerContainer}
            className="space-y-4"
          >
            {/* Phone ─────────────────────────────────────────────────────── */}
            <motion.a
              variants={cardReveal}
              href={PHONE_HREF}
              className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-slate-100
                         shadow-card hover:shadow-card-hover hover:-translate-y-0.5
                         transition-all duration-300 group"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: '#0A1628' }}
              >
                <Phone className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-0.5">
                  Telefon
                </p>
                <p className="text-lg font-bold text-slate-900 group-hover:text-navy-600 transition-colors duration-200">
                  {PHONE_DISPLAY}
                </p>
              </div>
            </motion.a>

            {/* WhatsApp ──────────────────────────────────────────────────── */}
            <motion.a
              variants={cardReveal}
              href={WHATSAPP_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-slate-100
                         shadow-card hover:shadow-card-hover hover:-translate-y-0.5
                         transition-all duration-300 group"
            >
              <div className="w-12 h-12 rounded-xl bg-green-500 flex items-center justify-center flex-shrink-0">
                <MessageCircle className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-0.5">
                  WhatsApp
                </p>
                <p className="text-base font-semibold text-slate-900 group-hover:text-green-600 transition-colors duration-200">
                  {icerik.whatsappKartMetni}
                </p>
              </div>
            </motion.a>

            {/* Email ─────────────────────────────────────────────────────── */}
            <motion.a
              variants={cardReveal}
              href={`mailto:${EMAIL}`}
              className="flex items-center gap-4 p-5 bg-white rounded-2xl border border-slate-100
                         shadow-card hover:shadow-card-hover hover:-translate-y-0.5
                         transition-all duration-300 group"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ backgroundColor: '#0A1628' }}
              >
                <Mail className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-0.5">
                  E-posta
                </p>
                <p className="text-sm font-semibold text-slate-900 group-hover:text-navy-600
                              transition-colors duration-200 break-all leading-snug">
                  {EMAIL}
                </p>
              </div>
            </motion.a>

            {/* Address ───────────────────────────────────────────────────── */}
            <motion.div
              variants={cardReveal}
              className="flex items-start gap-4 p-5 bg-white rounded-2xl border border-slate-100 shadow-card"
            >
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5"
                style={{ backgroundColor: '#0A1628' }}
              >
                <MapPin className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-0.5">
                  Adres
                </p>
                <p className="text-sm font-bold text-navy-800 mb-1">
                  {ticariUnvan}
                </p>
                <p className="text-sm font-semibold text-slate-900 leading-relaxed">
                  {iletisim.adresSatir1}
                  <br />
                  {iletisim.adresSatir2}
                </p>
              </div>
            </motion.div>

            {/* Office Hours ──────────────────────────────────────────────── */}
            <motion.div
              variants={cardReveal}
              className="flex items-center gap-4 p-5 bg-navy-50 rounded-2xl border border-navy-100"
            >
              <div className="icon-box-navy w-12 h-12 rounded-xl">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-navy-500 uppercase tracking-wide mb-0.5">
                  Çalışma Saatleri
                </p>
                <p className="text-sm font-bold text-navy-800">
                  {iletisim.calismaSaatleri}
                </p>
              </div>
            </motion.div>

            {/* Google Maps Embed ───────────────────────────────────────── */}
            <motion.div
              variants={cardReveal}
              className="relative w-full h-52 rounded-2xl overflow-hidden shadow-card"
            >
              <iframe
                src={iletisim.haritaGomuluBaglanti}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title={`Ofis Konumu - ${iletisim.haritaSorgusu}`}
                className="absolute inset-0 w-full h-full"
              />
            </motion.div>

            <motion.a
              variants={cardReveal}
              href={iletisim.yolTarifiBaglantisi}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 w-full py-3.5 rounded-2xl font-semibold text-sm text-white shadow-card transition-opacity hover:opacity-90"
              style={{ backgroundColor: '#0A1628' }}
            >
              <Navigation className="w-4 h-4" />
              {icerik.yolTarifiButonu}
            </motion.a>
          </motion.div>
          {/* end right column */}

        </div>
        {/* end grid */}

      </div>
    </section>
  );
}
