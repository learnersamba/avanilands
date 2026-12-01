import type { Metadata } from "next";

import { AboutView } from "@/components/views/about-view";
import { dict, type Lang } from "@/i18n";
import { localizeContent } from "@/i18n/content";
import { pageAlternates } from "@/i18n/seo";
import { getSiteContent } from "@/lib/data";

export function aboutMetadata(lang: Lang): Metadata {
  const t = dict(lang);
  return { title: t.about.title, description: t.about.metaDescription, alternates: pageAlternates(lang, "/about") };
}

export async function AboutPage({ lang }: { lang: Lang }) {
  return <AboutView content={localizeContent(await getSiteContent(), lang)} lang={lang} />;
}
