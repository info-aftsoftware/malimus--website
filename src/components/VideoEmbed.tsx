"use client";

import { useState } from "react";
import { Play } from "lucide-react";

/* lucide-react v1 marka ikonlarını kaldırdığı için YouTube glifi inline */
function YoutubeGlyph({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M23.5 6.2a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.51A3.02 3.02 0 0 0 .5 6.2C0 8.09 0 12 0 12s0 3.91.5 5.8a3.02 3.02 0 0 0 2.12 2.14c1.88.51 9.38.51 9.38.51s7.5 0 9.38-.51a3.02 3.02 0 0 0 2.12-2.14C24 15.91 24 12 24 12s0-3.91-.5-5.8ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z" />
    </svg>
  );
}

/* ─────────────────────────────────────────────────────────────── */
/*  Types                                                           */
/* ─────────────────────────────────────────────────────────────── */
interface VideoEmbedProps {
  videoId: string;
  title: string;
  /** Küçük üst etiket — örn. kanal adı */
  kanal?: string;
  /** Başlığı kapak görselinin üzerinde göster (kart dışında kullanım için) */
  showTitle?: boolean;
  /** Kapaktaki köşe etiketi — örn. "Konferans" */
  etiket?: string;
  className?: string;
}

/* ─────────────────────────────────────────────────────────────── */
/*  Component                                                       */
/*  Facade pattern: kapak görseli gösterilir, YouTube iframe'i      */
/*  yalnızca kullanıcı oynat'a bastığında yüklenir.                 */
/* ─────────────────────────────────────────────────────────────── */
export default function VideoEmbed({
  videoId,
  title,
  kanal,
  showTitle = true,
  etiket = "Video",
  className = "",
}: VideoEmbedProps) {
  const [playing, setPlaying] = useState(false);
  const [thumb, setThumb] = useState(
    `https://i.ytimg.com/vi/${videoId}/sddefault.jpg`,
  );

  return (
    <div
      className={`group relative aspect-video w-full overflow-hidden rounded-2xl bg-navy-950 ring-1 ring-white/15 shadow-navy ${className}`}
    >
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0&modestbranding=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`${title} — kaydı izle`}
          className="absolute inset-0 h-full w-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 focus-visible:ring-offset-2 focus-visible:ring-offset-navy-900"
        >
          {/* Kapak görseli */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={thumb}
            alt={`${title} — YouTube video kapak görseli`}
            loading="lazy"
            onError={() =>
              setThumb(`https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`)
            }
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-smooth group-hover:scale-[1.04]"
          />

          {/* Karartma katmanı */}
          <span
            aria-hidden="true"
            className={`absolute inset-0 bg-gradient-to-t transition-opacity duration-300 ${
              showTitle
                ? "from-navy-950/90 via-navy-950/25 to-navy-950/10 group-hover:from-navy-950/85"
                : "from-navy-950/55 via-navy-950/10 to-navy-950/25 group-hover:from-navy-950/45"
            }`}
          />

          {/* YouTube etiketi */}
          <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 backdrop-blur-sm">
            <YoutubeGlyph className="h-3 w-3 text-red-500" />
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/70">
              {etiket}
            </span>
          </span>

          {/* Oynat butonu */}
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 flex h-16 w-16 sm:h-20 sm:w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-gold-500 shadow-gold ring-4 ring-white/15 transition-all duration-300 ease-smooth group-hover:scale-110 group-hover:bg-gold-400"
          >
            <span className="absolute inset-0 rounded-full bg-gold-400/40 animate-pulse-slow" />
            <Play
              className="relative ml-0.5 h-6 w-6 sm:h-7 sm:w-7 fill-white text-white"
              strokeWidth={1.5}
            />
          </span>

          {/* Alt başlık */}
          {showTitle && (
            <span className="absolute inset-x-0 bottom-0 p-4 text-left">
              <span className="line-clamp-2 block text-sm font-semibold leading-snug text-white">
                {title}
              </span>
              {kanal && (
                <span className="mt-1 block text-xs text-white/55">{kanal}</span>
              )}
            </span>
          )}
        </button>
      )}
    </div>
  );
}
