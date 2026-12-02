import type { Metadata } from "next";

import { HomeView } from "@/components/views/home-view";
import type { Lang } from "@/i18n";
import { localizeContent, localizeFaqs } from "@/i18n/content";
import { pageAlternates } from "@/i18n/seo";
import {
  getBanners,
  getFaqs,
  getFeaturedProperties,
  getLocations,
  getPropertyTypes,
  getRecentProperties,
  getSiteContent,
  getSiteSettings,
  getTestimonials,
  getTypeCounts,
} from "@/lib/data";

export function homeMetadata(lang: Lang): Metadata {
  return { alternates: pageAlternates(lang, "/") };
}

/** The home page in one language (/ and /te). */
export async function HomePage({ lang }: { lang: Lang }) {
  const [content, faqs, testimonials, banners, featured, recent, locations, types, typeCounts, settings] = await Promise.all([
    getSiteContent(),
    getFaqs(),
    getTestimonials(),
    getBanners(),
    getFeaturedProperties(6),
    getRecentProperties(6),
    getLocations(),
    getPropertyTypes(),
    getTypeCounts(),
    getSiteSettings(),
  ]);
  return (
    <HomeView
      content={localizeContent(content, lang)}
      faqs={localizeFaqs(faqs, lang)}
      testimonials={testimonials}
      banners={banners}
      featured={featured}
      recent={recent}
      locations={locations}
      types={types}
      typeCounts={typeCounts}
      whatsapp={settings.whatsapp}
      lang={lang}
    />
  );
}
