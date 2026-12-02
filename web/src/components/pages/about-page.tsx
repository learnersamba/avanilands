import type { Metadata } from "next";

import { AboutView } from "@/components/views/about-view";
import { dict, type Lang } from "@/i18n";
import { localizeContent } from "@/i18n/content";
import { pageAlternates } from "@/i18n/seo";
import { getLocations, getSiteContent, getSiteSettings, getTypeCounts } from "@/lib/data";

export function aboutMetadata(lang: Lang): Metadata {
  const t = dict(lang);
  return { title: t.about.title, description: t.about.metaDescription, alternates: pageAlternates(lang, "/about") };
}

export async function AboutPage({ lang }: { lang: Lang }) {
  const [content, settings, typeCounts, locations] = await Promise.all([
    getSiteContent(),
    getSiteSettings(),
    getTypeCounts(),
    getLocations(),
  ]);
  const stats = {
    properties: Object.values(typeCounts).reduce((sum, n) => sum + n, 0),
    towns: locations.filter((location) => location.count > 0).length,
  };
  return <AboutView content={localizeContent(content, lang)} settings={settings} stats={stats} lang={lang} />;
}
