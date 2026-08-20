import type { MetadataRoute } from "next";
import { makaleler } from "@/data/makaleler";

export const dynamic = "force-static";

const BASE = "https://argeteknoparkmalimusavirlik.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${BASE}/`, lastModified: now, changeFrequency: "weekly", priority: 1.0 },
    { url: `${BASE}/hakkimizda`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    { url: `${BASE}/hizmetler`, lastModified: now, changeFrequency: "monthly", priority: 0.9 },
    { url: `${BASE}/mevzuat`, lastModified: now, changeFrequency: "monthly", priority: 0.7 },
    { url: `${BASE}/makaleler`, lastModified: now, changeFrequency: "weekly", priority: 0.9 },
    { url: `${BASE}/iletisim`, lastModified: now, changeFrequency: "yearly", priority: 0.7 },
  ];

  const articleRoutes: MetadataRoute.Sitemap = makaleler.map((m) => ({
    url: `${BASE}/makaleler/${m.slug}`,
    lastModified: new Date(m.tarihISO),
    changeFrequency: "yearly",
    priority: 0.7,
  }));

  return [...staticRoutes, ...articleRoutes];
}
