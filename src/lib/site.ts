/**
 * Sitenin teknik sabitleri. Bunlar panelden değiştirilmez; alan adı değişirse
 * yalnızca bu dosya güncellenir.
 */
export const SITE_URL = "https://teknomusavir.com";

/** "/logo.png" → "https://teknomusavir.com/logo.png" */
export function mutlakUrl(yol: string): string {
  if (/^https?:\/\//i.test(yol)) return yol;
  return `${SITE_URL}${yol.startsWith("/") ? "" : "/"}${yol}`;
}

/** JSON-LD'yi <script> içine güvenle gömmek için "<" karakterini kaçışlar. */
export function jsonLd(veri: unknown): string {
  return JSON.stringify(veri).replace(/</g, "\\u003c");
}
