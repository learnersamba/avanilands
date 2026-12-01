import type { MetadataRoute } from "next";

import { localePath } from "@/i18n";
import { getLandingCombos, getSitemapProperties } from "@/lib/data";
import { env } from "@/lib/env";

type Entry = Omit<MetadataRoute.Sitemap[number], "url" | "alternates">;

/**
 * /sitemap.xml: main pages, every published property and every landing page
 * with land on sale — each in English and Telugu (/te), linked to each other
 * so search engines show the right language. Legal pages are English only.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [properties, combos] = await Promise.all([getSitemapProperties(), getLandingCombos()]);
  const url = (path: string) => `${env.siteUrl}${path}`;
  const both = (path: string, entry: Entry): MetadataRoute.Sitemap => {
    const languages = { "en-IN": url(path), "te-IN": url(localePath("te", path)) };
    return [
      { url: url(path), ...entry, alternates: { languages } },
      { url: url(localePath("te", path)), ...entry, alternates: { languages } },
    ];
  };
  const cities = [...new Set(combos.map((combo) => combo.location_slug))];
  return [
    ...both("/", { changeFrequency: "daily", priority: 1 }),
    ...both("/land", { changeFrequency: "daily", priority: 0.9 }),
    ...cities.flatMap((city) => both(`/land-for-sale/${city}`, { changeFrequency: "daily", priority: 0.8 })),
    ...combos.flatMap((combo) =>
      both(`/${combo.type_seo_slug}-for-sale/${combo.location_slug}`, { changeFrequency: "daily", priority: 0.7 }),
    ),
    ...properties.flatMap((property) =>
      both(`/land/${property.slug}`, { lastModified: property.updated_at, changeFrequency: "weekly", priority: 0.8 }),
    ),
    ...["/locations", "/about", "/contact", "/faq"].flatMap((path) =>
      both(path, { changeFrequency: "monthly", priority: 0.5 }),
    ),
    ...["/terms", "/privacy", "/disclaimer"].map((path) => ({
      url: url(path),
      changeFrequency: "yearly" as const,
      priority: 0.2,
    })),
  ];
}
