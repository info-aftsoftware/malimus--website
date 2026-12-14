/**
 * Paneldeki seçim listelerinin (ikon, renk) koddaki karşılıkları.
 *
 * Tailwind sınıfları burada tam metin olarak yazılır; böylece Tailwind derleme
 * sırasında onları görür ve CSS'e ekler. Panelde serbest sınıf yazılamaz,
 * yalnızca buradaki anahtarlar seçilebilir.
 */
import {
  Award,
  BadgePercent,
  Bell,
  BookOpen,
  Briefcase,
  Building2,
  Calculator,
  CheckCircle2,
  Clock,
  Coins,
  Factory,
  FileText,
  FlaskConical,
  Globe,
  GraduationCap,
  Handshake,
  Landmark,
  Layers,
  Leaf,
  Lightbulb,
  MessageSquare,
  PiggyBank,
  Receipt,
  Rocket,
  Scale,
  ShieldCheck,
  Target,
  TrendingUp,
  Users,
  Zap,
  type LucideIcon,
} from "lucide-react";

export const IKONLAR: Record<string, LucideIcon> = {
  Rocket,
  FlaskConical,
  FileText,
  Users,
  Award,
  Building2,
  Bell,
  Zap,
  MessageSquare,
  Layers,
  CheckCircle2,
  Clock,
  Briefcase,
  Calculator,
  Landmark,
  Scale,
  ShieldCheck,
  TrendingUp,
  PiggyBank,
  Receipt,
  Lightbulb,
  Handshake,
  Globe,
  Target,
  BookOpen,
  GraduationCap,
  Leaf,
  Factory,
  Coins,
  BadgePercent,
};

/** Bilinmeyen bir ikon adı gelirse siteyi bozmadan varsayılan ikonu döndürür. */
export function ikonBul(ad: string | undefined, varsayilan: LucideIcon = CheckCircle2): LucideIcon {
  return (ad && IKONLAR[ad]) || varsayilan;
}

/** Makale kapak / üst şerit renkleri */
export const KAPAK_RENKLERI: Record<string, string> = {
  lacivert: "from-[#142860] to-[#1E3A8A]",
  mavi: "from-blue-800 to-blue-600",
  "mavi-cividi": "from-blue-800 to-indigo-700",
  civit: "from-indigo-700 to-blue-600",
  mor: "from-purple-700 to-indigo-600",
  camgobegi: "from-cyan-700 to-sky-600",
  turkuaz: "from-teal-700 to-cyan-600",
  zumrut: "from-emerald-700 to-teal-600",
  "zumrut-yesil": "from-emerald-700 to-green-600",
  yesil: "from-green-700 to-emerald-600",
  hardal: "from-yellow-700 to-orange-600",
  turuncu: "from-amber-600 to-orange-500",
  kirmizi: "from-red-700 to-pink-600",
};

export const kapakSinifi = (anahtar: string | undefined) =>
  KAPAK_RENKLERI[anahtar ?? ""] ?? KAPAK_RENKLERI.lacivert;

/** Makale kategori rozet renkleri */
export interface KategoriStili {
  badge: string;
  dot: string;
  bar: string;
}

export const KATEGORI_RENKLERI: Record<string, KategoriStili> = {
  amber: {
    badge: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
    bar: "from-amber-500 to-orange-400",
  },
  mavi: {
    badge: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
    bar: "from-blue-700 to-blue-500",
  },
  zumrut: {
    badge: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
    bar: "from-emerald-600 to-teal-500",
  },
  turkuaz: {
    badge: "bg-teal-50 text-teal-700 border-teal-200",
    dot: "bg-teal-500",
    bar: "from-teal-600 to-cyan-500",
  },
  mor: {
    badge: "bg-purple-50 text-purple-700 border-purple-200",
    dot: "bg-purple-500",
    bar: "from-purple-600 to-indigo-500",
  },
  gri: {
    badge: "bg-slate-100 text-slate-600 border-slate-200",
    dot: "bg-slate-400",
    bar: "from-slate-500 to-slate-400",
  },
};

export function kategoriStili(
  kategoriId: string,
  liste: { id: string; renk: string }[],
): KategoriStili {
  const renk = liste.find((k) => k.id === kategoriId)?.renk;
  return KATEGORI_RENKLERI[renk ?? ""] ?? KATEGORI_RENKLERI.gri;
}
