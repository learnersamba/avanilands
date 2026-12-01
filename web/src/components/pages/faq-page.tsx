import type { Metadata } from "next";

import { FaqView } from "@/components/views/faq-view";
import { dict, type Lang } from "@/i18n";
import { localizeFaqs } from "@/i18n/content";
import { pageAlternates } from "@/i18n/seo";
import { getFaqs } from "@/lib/data";

export function faqMetadata(lang: Lang): Metadata {
  const t = dict(lang);
  return { title: t.faq.title, description: t.faq.metaDescription, alternates: pageAlternates(lang, "/faq") };
}

export async function FaqPage({ lang }: { lang: Lang }) {
  return <FaqView faqs={localizeFaqs(await getFaqs(), lang)} lang={lang} />;
}
