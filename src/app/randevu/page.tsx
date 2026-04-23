'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  Rocket,
  FlaskConical,
  FileText,
  Users,
  Award,
  Building2,
  ChevronLeft,
  ChevronRight,
  Check,
  CalendarDays,
  Clock,
  User,
  Building,
  Phone,
  Mail,
  MessageSquare,
  Loader2,
  CheckCircle2,
  Home,
  RefreshCw,
} from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface Service {
  id: string;
  name: string;
  description: string;
  Icon: React.ComponentType<{ size?: number; className?: string; strokeWidth?: number }>;
}

interface BookingForm {
  name: string;
  company: string;
  phone: string;
  email: string;
  message: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// Constants
// ─────────────────────────────────────────────────────────────────────────────

const SERVICES: Service[] = [
  {
    id: 'teknokent',
    name: 'Teknokent Danışmanlığı',
    description: '4691 Sayılı Kanun kapsamında vergi istisnaları ve teşvik optimizasyonu',
    Icon: Rocket,
  },
  {
    id: 'arge-merkezi',
    name: 'Ar-Ge & Tasarım Merkezi',
    description: '5746 kapsamında Ar-Ge ve Tasarım Merkezi kurulumu ve yönetimi',
    Icon: FlaskConical,
  },
  {
    id: 'vergi',
    name: 'Vergi Planlaması',
    description: 'Teknokent ve Ar-Ge firmalarına özel kapsamlı vergi optimizasyonu',
    Icon: FileText,
  },
  {
    id: 'bordro',
    name: 'Ar-Ge Bordrosu & SGK',
    description: 'Ar-Ge personeli SGK teşvikleri ve bordro süreçlerinin yönetimi',
    Icon: Users,
  },
  {
    id: 'tubitak',
    name: 'TÜBİTAK / KOSGEB',
    description: 'Hibe ve destek programı başvuru süreçlerinde uzman danışmanlık',
    Icon: Award,
  },
  {
    id: 'kurulus',
    name: 'Şirket Kuruluşu',
    description: "Teknokent'te şirket kuruluşu, lisans ve başlangıç süreçleri",
    Icon: Building2,
  },
];

const TIME_SLOTS = [
  '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
];

const TR_MONTHS = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];

const TR_DAYS_FULL = [
  'Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi',
];

// Monday-first column headers
const DOW_HEADERS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];

const WIZARD_STEPS = [
  { label: 'Hizmet' },
  { label: 'Tarih & Saat' },
  { label: 'Bilgiler' },
  { label: 'Onay' },
];

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Deterministic ~30 % unavailability — no randomness on re-render */
function getUnavailableSlots(date: Date): Set<string> {
  const seed = date.getDate() + date.getMonth() * 31 + date.getFullYear() * 12;
  return new Set(
    TIME_SLOTS.filter((_, i) => (seed * 3 + i * 7 + i * i * 2) % 10 < 3),
  );
}

/** "15 Nisan 2025, Salı" */
function formatDate(date: Date): string {
  return `${date.getDate()} ${TR_MONTHS[date.getMonth()]} ${date.getFullYear()}, ${
    TR_DAYS_FULL[date.getDay()]
  }`;
}

function getMidnight(d = new Date()): Date {
  const c = new Date(d);
  c.setHours(0, 0, 0, 0);
  return c;
}

// ─────────────────────────────────────────────────────────────────────────────
// Framer-Motion slide variants (shared)
// ─────────────────────────────────────────────────────────────────────────────

const slideVariants = {
  enter: (dir: number) => ({
    x: dir > 0 ? 72 : -72,
    opacity: 0,
  }),
  center: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.34, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] },
  },
  exit: (dir: number) => ({
    x: dir > 0 ? -72 : 72,
    opacity: 0,
    transition: { duration: 0.22, ease: [0.4, 0, 0.2, 1] as [number, number, number, number] },
  }),
};

// ─────────────────────────────────────────────────────────────────────────────
// ProgressBar
// ─────────────────────────────────────────────────────────────────────────────

function ProgressBar({ currentStep }: { currentStep: number }) {
  return (
    <div className="flex items-start justify-center mb-10 select-none">
      {WIZARD_STEPS.map((s, idx) => {
        const num = idx + 1;
        const isDone = num < currentStep;
        const isCur = num === currentStep;

        return (
          <div key={s.label} className="flex items-start">
            {/* Node */}
            <div className="flex flex-col items-center gap-2">
              <div className="relative flex items-center justify-center">
                {isCur && (
                  <span className="absolute inset-0 rounded-full bg-gold-500 opacity-25 animate-ping" />
                )}
                <div
                  className={[
                    'relative z-10 w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-500',
                    isDone ? 'bg-navy-600 text-white shadow-button' : '',
                    isCur ? 'bg-gold-500 text-white shadow-gold' : '',
                    !isDone && !isCur ? 'bg-slate-100 text-slate-400 border-2 border-slate-200' : '',
                  ].join(' ')}
                >
                  {isDone ? <Check size={16} strokeWidth={3} /> : num}
                </div>
              </div>
              <span
                className={[
                  'text-xs font-semibold hidden sm:block text-center whitespace-nowrap transition-colors duration-300',
                  isCur ? 'text-gold-600' : isDone ? 'text-navy-600' : 'text-slate-400',
                ].join(' ')}
              >
                {s.label}
              </span>
            </div>

            {/* Connector */}
            {idx < WIZARD_STEPS.length - 1 && (
              <div className="flex items-center pb-7 mx-2 sm:mx-3">
                <div
                  className={[
                    'h-0.5 w-8 sm:w-14 lg:w-20 rounded-full transition-all duration-500',
                    num < currentStep ? 'bg-navy-600' : 'bg-slate-200',
                  ].join(' ')}
                />
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 1 — Service Selection
// ─────────────────────────────────────────────────────────────────────────────

function ServiceStep({
  selected,
  onSelect,
  onNext,
}: {
  selected: string | null;
  onSelect: (id: string) => void;
  onNext: () => void;
}) {
  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
          Hangi konuda danışmak istersiniz?
        </h2>
        <p className="text-slate-500 text-sm sm:text-base">
          Hizmet alanınızı seçerek başlayın
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-8">
        {SERVICES.map((service) => {
          const { Icon } = service;
          const isSelected = selected === service.id;

          return (
            <motion.button
              key={service.id}
              whileHover={{ y: -2, transition: { duration: 0.15 } }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelect(service.id)}
              className={[
                'relative text-left p-4 sm:p-5 rounded-2xl border-2 transition-all duration-200 group',
                isSelected
                  ? 'border-navy-600 bg-navy-50 shadow-button'
                  : 'border-slate-200 bg-white hover:border-navy-300 hover:shadow-card',
              ].join(' ')}
            >
              {/* Checkmark */}
              {isSelected && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 300, damping: 18 }}
                  className="absolute top-3 right-3 w-5 h-5 rounded-full bg-navy-600 flex items-center justify-center"
                >
                  <Check size={11} className="text-white" strokeWidth={3} />
                </motion.span>
              )}

              {/* Icon box */}
              <div
                className={[
                  'w-11 h-11 rounded-xl flex items-center justify-center mb-3 transition-all duration-200',
                  isSelected
                    ? 'bg-navy-600 text-white'
                    : 'bg-navy-50 text-navy-600 group-hover:bg-navy-100',
                ].join(' ')}
              >
                <Icon size={20} />
              </div>

              <p
                className={[
                  'font-semibold text-sm leading-snug mb-1.5',
                  isSelected ? 'text-navy-800' : 'text-slate-800',
                ].join(' ')}
              >
                {service.name}
              </p>
              <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">
                {service.description}
              </p>
            </motion.button>
          );
        })}
      </div>

      <div className="flex justify-end">
        <motion.button
          whileHover={selected ? { y: -1 } : undefined}
          whileTap={selected ? { scale: 0.98 } : undefined}
          onClick={onNext}
          disabled={!selected}
          className={[
            'btn-primary px-8 py-3.5 text-base',
            !selected ? 'opacity-50 cursor-not-allowed' : '',
          ].join(' ')}
        >
          Sonraki Adım →
        </motion.button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 2 — Date & Time
// ─────────────────────────────────────────────────────────────────────────────

function DateTimeStep({
  selectedDate,
  selectedTime,
  onDateSelect,
  onTimeSelect,
  onNext,
  onBack,
}: {
  selectedDate: Date | null;
  selectedTime: string | null;
  onDateSelect: (d: Date) => void;
  onTimeSelect: (t: string) => void;
  onNext: () => void;
  onBack: () => void;
}) {
  const today = getMidnight();

  const [calMonth, setCalMonth] = useState<Date>(() => {
    const d = getMidnight();
    d.setDate(1);
    return d;
  });

  const maxDate = getMidnight();
  maxDate.setDate(maxDate.getDate() + 60);

  // Build Monday-first calendar cells
  const firstOfMonth = new Date(calMonth.getFullYear(), calMonth.getMonth(), 1);
  const startOffset = (firstOfMonth.getDay() + 6) % 7; // Mon=0 … Sun=6
  const daysInMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 0).getDate();
  const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

  const cells: (Date | null)[] = Array.from({ length: totalCells }, (_, i) => {
    const day = i - startOffset + 1;
    if (day < 1 || day > daysInMonth) return null;
    return getMidnight(new Date(calMonth.getFullYear(), calMonth.getMonth(), day));
  });

  const isDayDisabled = (d: Date) => {
    const dow = d.getDay();
    return dow === 0 || dow === 6 || d < today || d > maxDate;
  };

  const isDayToday = (d: Date) => d.getTime() === today.getTime();
  const isDaySelected = (d: Date) => !!selectedDate && d.getTime() === selectedDate.getTime();

  const canGoPrev =
    calMonth.getFullYear() > today.getFullYear() ||
    calMonth.getMonth() > today.getMonth();

  const prevMonth = () =>
    setCalMonth((p) => new Date(p.getFullYear(), p.getMonth() - 1, 1));
  const nextMonth = () =>
    setCalMonth((p) => new Date(p.getFullYear(), p.getMonth() + 1, 1));

  const unavailable = selectedDate ? getUnavailableSlots(selectedDate) : new Set<string>();
  const canProceed = !!selectedDate && !!selectedTime;

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
          Görüşme tarihi ve saatini seçin
        </h2>
        <p className="text-slate-500 text-sm sm:text-base">
          Haftaiçi müsait saatlerimizden size uygun olanı seçin
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* ── Calendar ── */}
        <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200">
          {/* Month navigation */}
          <div className="flex items-center justify-between mb-5">
            <button
              onClick={prevMonth}
              disabled={!canGoPrev}
              aria-label="Önceki ay"
              className={[
                'w-9 h-9 rounded-xl flex items-center justify-center transition-colors',
                canGoPrev
                  ? 'text-navy-600 hover:bg-navy-100'
                  : 'text-slate-300 cursor-not-allowed',
              ].join(' ')}
            >
              <ChevronLeft size={18} />
            </button>

            <h3 className="font-bold text-slate-800">
              {TR_MONTHS[calMonth.getMonth()]} {calMonth.getFullYear()}
            </h3>

            <button
              onClick={nextMonth}
              aria-label="Sonraki ay"
              className="w-9 h-9 rounded-xl flex items-center justify-center text-navy-600 hover:bg-navy-100 transition-colors"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          {/* Day-of-week headers */}
          <div className="grid grid-cols-7 mb-1">
            {DOW_HEADERS.map((d) => (
              <div
                key={d}
                className={[
                  'text-center text-[11px] font-bold py-1.5',
                  d === 'Cmt' || d === 'Paz' ? 'text-slate-300' : 'text-slate-500',
                ].join(' ')}
              >
                {d}
              </div>
            ))}
          </div>

          {/* Grid */}
          <div className="grid grid-cols-7 gap-y-0.5">
            {cells.map((date, i) => {
              if (!date) return <div key={`e${i}`} className="h-9" />;

              const disabled = isDayDisabled(date);
              const todayMark = isDayToday(date);
              const selMark = isDaySelected(date);

              return (
                <button
                  key={date.toISOString()}
                  disabled={disabled}
                  onClick={() => onDateSelect(new Date(date))}
                  className={[
                    'h-9 w-full rounded-xl text-sm font-semibold transition-all duration-150',
                    'flex items-center justify-center',
                    selMark
                      ? 'bg-navy-600 text-white shadow-button'
                      : todayMark && !disabled
                      ? 'border-2 border-gold-500 text-navy-700 hover:bg-navy-50'
                      : disabled
                      ? 'text-slate-300 cursor-not-allowed'
                      : 'text-slate-700 hover:bg-navy-100 hover:text-navy-800 cursor-pointer',
                  ].join(' ')}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-4 pt-4 border-t border-slate-200">
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="w-3 h-3 rounded-full border-2 border-gold-500 flex-shrink-0 inline-block" />
              Bugün
            </span>
            <span className="flex items-center gap-1.5 text-xs text-slate-500">
              <span className="w-3 h-3 rounded-full bg-navy-600 flex-shrink-0 inline-block" />
              Seçili
            </span>
            <span className="flex items-center gap-1.5 text-xs text-slate-400">
              <span className="w-3 h-3 rounded-full bg-slate-200 flex-shrink-0 inline-block" />
              Müsait Değil
            </span>
          </div>
        </div>

        {/* ── Time Slots ── */}
        <div>
          <AnimatePresence mode="wait">
            {selectedDate ? (
              <motion.div
                key="slots"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22 }}
              >
                <div className="flex items-center gap-2 mb-1">
                  <Clock size={15} className="text-navy-600" />
                  <h3 className="font-bold text-slate-800 text-sm">Müsait Saatler</h3>
                </div>
                <p className="text-xs text-slate-500 mb-4">{formatDate(selectedDate)}</p>

                <div className="grid grid-cols-2 gap-2.5">
                  {TIME_SLOTS.map((slot) => {
                    const isDolu = unavailable.has(slot);
                    const isSlotSel = selectedTime === slot;

                    return (
                      <button
                        key={slot}
                        disabled={isDolu}
                        onClick={() => !isDolu && onTimeSelect(slot)}
                        className={[
                          'px-3 py-3 rounded-xl text-sm font-semibold border-2 transition-all duration-150',
                          'flex items-center justify-between gap-2',
                          isSlotSel
                            ? 'bg-navy-600 text-white border-navy-600 shadow-button'
                            : isDolu
                            ? 'bg-slate-100 text-slate-300 border-slate-200 cursor-not-allowed'
                            : 'bg-white text-navy-700 border-navy-200 hover:bg-navy-600 hover:text-white hover:border-navy-600 hover:shadow-button cursor-pointer',
                        ].join(' ')}
                      >
                        {/* Time label — strikethrough only on text, not the badge */}
                        <span
                          className={[
                            'flex items-center gap-1.5',
                            isDolu ? 'line-through' : '',
                          ].join(' ')}
                        >
                          <Clock size={12} strokeWidth={2.5} />
                          {slot}
                        </span>

                        {isDolu ? (
                          <span className="text-[9px] font-bold uppercase bg-slate-200 text-slate-400 rounded px-1.5 py-0.5 flex-shrink-0">
                            Dolu
                          </span>
                        ) : isSlotSel ? (
                          <Check size={13} strokeWidth={3} />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-full flex flex-col items-center justify-center text-center py-16 px-4"
              >
                <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                  <CalendarDays size={28} className="text-slate-300" />
                </div>
                <p className="font-semibold text-slate-400 text-sm">Önce bir tarih seçin</p>
                <p className="text-xs text-slate-400 mt-1 leading-relaxed max-w-[180px]">
                  Soldan tarih seçtikten sonra müsait saatler görünecek
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="flex justify-between pt-4 border-t border-slate-100">
        <button onClick={onBack} className="btn-secondary">
          ← Geri
        </button>
        <motion.button
          whileHover={canProceed ? { y: -1 } : undefined}
          whileTap={canProceed ? { scale: 0.98 } : undefined}
          onClick={onNext}
          disabled={!canProceed}
          className={[
            'btn-primary px-8 py-3',
            !canProceed ? 'opacity-50 cursor-not-allowed' : '',
          ].join(' ')}
        >
          Sonraki Adım →
        </motion.button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 3 — Contact Form
// ─────────────────────────────────────────────────────────────────────────────

function ContactStep({
  formData,
  onChange,
  onSubmit,
  onBack,
  isLoading,
  selectedService,
  selectedDate,
  selectedTime,
}: {
  formData: BookingForm;
  onChange: (field: keyof BookingForm, value: string) => void;
  onSubmit: () => void;
  onBack: () => void;
  isLoading: boolean;
  selectedService: Service | null;
  selectedDate: Date | null;
  selectedTime: string | null;
}) {
  const [errors, setErrors] = useState<Partial<Record<keyof BookingForm, string>>>({});

  const validate = (): boolean => {
    const e: Partial<Record<keyof BookingForm, string>> = {};
    if (!formData.name.trim()) e.name = 'Ad Soyad zorunludur';
    if (!formData.phone.trim()) e.phone = 'Telefon numarası zorunludur';
    if (!formData.email.trim()) {
      e.email = 'E-posta adresi zorunludur';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      e.email = 'Geçerli bir e-posta adresi giriniz';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  type FieldCfg = {
    field: keyof BookingForm;
    label: string;
    placeholder: string;
    type: string;
    required: boolean;
    FieldIcon: React.ComponentType<{ size?: number; className?: string }>;
    span?: true;
    textarea?: true;
  };

  const fields: FieldCfg[] = [
    {
      field: 'name',
      label: 'Ad Soyad',
      placeholder: 'Ahmet Yılmaz',
      type: 'text',
      required: true,
      FieldIcon: User,
    },
    {
      field: 'company',
      label: 'Firma Adı / Teknokent',
      placeholder: 'ABC Teknoloji A.Ş.',
      type: 'text',
      required: false,
      FieldIcon: Building,
    },
    {
      field: 'phone',
      label: 'Telefon',
      placeholder: '+90 555 123 45 67',
      type: 'tel',
      required: true,
      FieldIcon: Phone,
    },
    {
      field: 'email',
      label: 'E-posta',
      placeholder: 'ahmet@firma.com',
      type: 'email',
      required: true,
      FieldIcon: Mail,
    },
    {
      field: 'message',
      label: 'Mesajınız / Notlarınız',
      placeholder:
        'Mevcut durumunuz veya özellikle merak ettiğiniz konular hakkında bilgi verebilirsiniz...',
      type: 'text',
      required: false,
      FieldIcon: MessageSquare,
      span: true,
      textarea: true,
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
          İletişim bilgilerinizi girin
        </h2>
        <p className="text-slate-500 text-sm sm:text-base">
          Randevunuzu tamamlamak için aşağıdaki bilgileri doldurun
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
        {fields.map(({ field, label, placeholder, type, required, FieldIcon, span, textarea }) => (
          <div key={field} className={span ? 'md:col-span-2' : ''}>
            <label className="flex items-center gap-1.5 text-sm font-semibold text-slate-700 mb-1.5">
              <FieldIcon size={13} className="text-navy-600" />
              {label}
              {required ? (
                <span className="text-red-500 ml-0.5">*</span>
              ) : (
                <span className="text-slate-400 text-xs font-normal ml-1">(opsiyonel)</span>
              )}
            </label>

            {textarea ? (
              <textarea
                rows={3}
                value={formData[field]}
                onChange={(e) => onChange(field, e.target.value)}
                placeholder={placeholder}
                className="input-field resize-none"
              />
            ) : (
              <input
                type={type}
                value={formData[field]}
                onChange={(e) => onChange(field, e.target.value)}
                placeholder={placeholder}
                className={[
                  'input-field',
                  errors[field] ? 'border-red-400 ring-1 ring-red-300 focus:ring-red-400' : '',
                ].join(' ')}
              />
            )}

            {errors[field] && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-500 text-xs mt-1.5 flex items-center gap-1"
              >
                <span className="w-3.5 h-3.5 rounded-full bg-red-100 text-red-500 flex-shrink-0 flex items-center justify-center text-[10px] font-bold">
                  !
                </span>
                {errors[field]}
              </motion.p>
            )}
          </div>
        ))}
      </div>

      {/* Booking summary reminder */}
      {(selectedService || selectedDate) && (
        <div className="bg-gradient-to-br from-navy-50 to-navy-100/40 border border-navy-200/70 rounded-2xl p-4 mb-6">
          <h4 className="text-xs font-bold text-navy-700 uppercase tracking-wide mb-3 flex items-center gap-1.5">
            <Check size={13} className="text-navy-600" />
            Randevu Özeti
          </h4>
          <div className="space-y-2">
            {selectedService && (
              <div className="flex items-center gap-2.5 text-sm">
                <span className="text-base leading-none">📋</span>
                <span className="text-navy-800 font-medium">{selectedService.name}</span>
              </div>
            )}
            {selectedDate && selectedTime && (
              <div className="flex items-center gap-2.5 text-sm">
                <span className="text-base leading-none">📅</span>
                <span className="text-navy-800 font-medium">
                  {formatDate(selectedDate)} — {selectedTime}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      <div className="flex justify-between pt-4 border-t border-slate-100">
        <button onClick={onBack} disabled={isLoading} className="btn-secondary">
          ← Geri
        </button>
        <motion.button
          whileHover={{ y: -1 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => { if (validate()) onSubmit(); }}
          disabled={isLoading}
          className="btn-primary px-8 py-3.5 text-base min-w-[200px] justify-center"
        >
          {isLoading ? (
            <>
              <Loader2 size={16} className="animate-spin" />
              Gönderiliyor...
            </>
          ) : (
            'Randevuyu Onayla →'
          )}
        </motion.button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Step 4 — Success
// ─────────────────────────────────────────────────────────────────────────────

function SuccessStep({
  selectedService,
  selectedDate,
  selectedTime,
  formData,
  onReset,
}: {
  selectedService: Service | null;
  selectedDate: Date | null;
  selectedTime: string | null;
  formData: BookingForm;
  onReset: () => void;
}) {
  type DetailRow = {
    DetailIcon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
    label: string;
    value: string;
  };

  const details: DetailRow[] = [
    ...(selectedService
      ? [{ DetailIcon: selectedService.Icon, label: 'Hizmet', value: selectedService.name }]
      : []),
    ...(selectedDate && selectedTime
      ? [
          {
            DetailIcon: CalendarDays,
            label: 'Tarih & Saat',
            value: `${formatDate(selectedDate)} — ${selectedTime}`,
          },
        ]
      : []),
    ...(formData.name ? [{ DetailIcon: User, label: 'Ad Soyad', value: formData.name }] : []),
    ...(formData.company
      ? [{ DetailIcon: Building, label: 'Firma', value: formData.company }]
      : []),
    ...(formData.phone ? [{ DetailIcon: Phone, label: 'Telefon', value: formData.phone }] : []),
    ...(formData.email ? [{ DetailIcon: Mail, label: 'E-posta', value: formData.email }] : []),
  ];

  return (
    <div className="text-center py-2">
      {/* Animated success icon */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 220, damping: 16, delay: 0.05 }}
        className="flex justify-center mb-7"
      >
        <div className="relative">
          {/* Ripple */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0.6 }}
            animate={{ scale: 1.8, opacity: 0 }}
            transition={{ delay: 0.35, duration: 0.9, ease: 'easeOut' }}
            className="absolute inset-0 rounded-full bg-emerald-400 pointer-events-none"
          />
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-navy-700 via-navy-600 to-emerald-500 flex items-center justify-center shadow-navy relative z-10">
            <CheckCircle2 size={50} className="text-white" strokeWidth={1.5} />
          </div>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
      >
        <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
          Randevunuz Alındı!
        </h2>
        <p className="text-slate-500 max-w-md mx-auto leading-relaxed mb-2">
          En kısa sürede sizinle iletişime geçeceğiz. Görüşme detayları
        </p>
        <p className="font-semibold text-navy-700 mb-8 text-sm">{formData.email}</p>
        <p className="text-slate-500 max-w-md mx-auto -mt-6 mb-8 text-sm">
          adresinize gönderilecektir.
        </p>
      </motion.div>

      {/* Details card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-left max-w-lg mx-auto mb-8"
      >
        <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-5">
          Randevu Detayları
        </h3>

        <div className="space-y-4">
          {details.map(({ DetailIcon, label, value }) => (
            <div key={label} className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-lg bg-navy-50 text-navy-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                <DetailIcon size={14} strokeWidth={2} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide mb-0.5">
                  {label}
                </p>
                <p className="text-sm font-semibold text-slate-800 leading-snug break-words">
                  {value}
                </p>
              </div>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Action buttons */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="flex flex-col sm:flex-row items-center justify-center gap-3"
      >
        <Link href="/" className="btn-secondary">
          <Home size={16} />
          Ana Sayfaya Dön
        </Link>
        <button onClick={onReset} className="btn-primary">
          <RefreshCw size={15} />
          Yeni Randevu Al
        </button>
      </motion.div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Page Component
// ─────────────────────────────────────────────────────────────────────────────

export default function RandevuPage() {
  const [step, setStep] = useState<number>(1);
  const [direction, setDirection] = useState<number>(1);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [formData, setFormData] = useState<BookingForm>({
    name: '',
    company: '',
    phone: '',
    email: '',
    message: '',
  });

  const selectedService = SERVICES.find((s) => s.id === selectedServiceId) ?? null;

  const goNext = useCallback(() => {
    setDirection(1);
    setStep((s) => s + 1);
  }, []);

  const goBack = useCallback(() => {
    setDirection(-1);
    setStep((s) => s - 1);
  }, []);

  const handleFormChange = useCallback(
    (field: keyof BookingForm, value: string) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
    },
    [],
  );

  const handleDateSelect = useCallback((date: Date) => {
    setSelectedDate(date);
    setSelectedTime(null); // reset time when date changes
  }, []);

  const handleSubmit = useCallback(() => {
    setIsLoading(true);
    // Simulate API request
    setTimeout(() => {
      setIsLoading(false);
      setDirection(1);
      setStep(4);
    }, 1500);
  }, []);

  const handleReset = useCallback(() => {
    setStep(1);
    setDirection(1);
    setSelectedServiceId(null);
    setSelectedDate(null);
    setSelectedTime(null);
    setIsLoading(false);
    setFormData({ name: '', company: '', phone: '', email: '', message: '' });
  }, []);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────────── */}
      <section className="relative bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 pt-32 pb-24 overflow-hidden">
        {/* Background layers */}
        <div className="absolute inset-0 bg-dots opacity-[0.18] pointer-events-none" />
        <div className="absolute top-0 right-0 w-[520px] h-[520px] rounded-full bg-gold-500 opacity-[0.045] blur-3xl translate-x-1/3 -translate-y-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full bg-navy-400 opacity-[0.12] blur-3xl -translate-x-1/3 translate-y-1/3 pointer-events-none" />
        <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-50 to-transparent pointer-events-none" />

        <div className="section-container relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: [0.4, 0, 0.2, 1] }}
          >
            {/* Badge */}
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 border border-white/20 text-gold-400 text-xs font-semibold uppercase tracking-wider mb-7 backdrop-blur-sm">
              <CalendarDays size={12} />
              Ücretsiz Ön Görüşme
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white mb-5 leading-tight tracking-tight">
              Randevu Al
            </h1>
            <p className="text-lg sm:text-xl text-navy-200/90 max-w-xl mx-auto leading-relaxed">
              Teknokent ve Ar-Ge firmanız için{' '}
              <span className="text-gold-400 font-semibold">ücretsiz ön görüşme</span> talep edin
            </p>
          </motion.div>

          {/* Stats row */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="flex flex-wrap items-center justify-center gap-10 mt-12"
          >
            {[
              { value: '%100', label: 'Ücretsiz Görüşme' },
              { value: '30 dk', label: 'Süre' },
              { value: '24 sa', label: 'Yanıt Süresi' },
            ].map((stat) => (
              <div key={stat.label} className="flex flex-col items-center gap-1">
                <span className="text-2xl sm:text-3xl font-extrabold text-gold-400 leading-none">
                  {stat.value}
                </span>
                <span className="text-xs text-navy-300 font-medium tracking-wide">
                  {stat.label}
                </span>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ── Wizard ───────────────────────────────────────────────────────── */}
      <section className="bg-slate-50 pb-24 pt-0">
        <div className="section-container">
          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.55 }}
            className="max-w-4xl mx-auto"
          >
            {/* Card */}
            <div className="bg-white rounded-3xl shadow-[0_28px_80px_-16px_rgba(14,30,80,0.15),0_4px_20px_-4px_rgba(14,30,80,0.07)] border border-slate-100/80 p-6 sm:p-8 lg:p-10">
              {/* Progress bar (steps 1–3 only) */}
              {step < 4 && <ProgressBar currentStep={step} />}

              {/* Animated step content */}
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={step}
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                >
                  {step === 1 && (
                    <ServiceStep
                      selected={selectedServiceId}
                      onSelect={setSelectedServiceId}
                      onNext={goNext}
                    />
                  )}

                  {step === 2 && (
                    <DateTimeStep
                      selectedDate={selectedDate}
                      selectedTime={selectedTime}
                      onDateSelect={handleDateSelect}
                      onTimeSelect={setSelectedTime}
                      onNext={goNext}
                      onBack={goBack}
                    />
                  )}

                  {step === 3 && (
                    <ContactStep
                      formData={formData}
                      onChange={handleFormChange}
                      onSubmit={handleSubmit}
                      onBack={goBack}
                      isLoading={isLoading}
                      selectedService={selectedService}
                      selectedDate={selectedDate}
                      selectedTime={selectedTime}
                    />
                  )}

                  {step === 4 && (
                    <SuccessStep
                      selectedService={selectedService}
                      selectedDate={selectedDate}
                      selectedTime={selectedTime}
                      formData={formData}
                      onReset={handleReset}
                    />
                  )}
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Trust note */}
            {step < 4 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.55 }}
                className="text-center text-xs text-slate-400 mt-5 flex items-center justify-center gap-1.5"
              >
                <span>🔒</span>
                Bilgileriniz güvende — hiçbir zaman üçüncü taraflarla paylaşılmaz
              </motion.p>
            )}
          </motion.div>
        </div>
      </section>
    </>
  );
}
