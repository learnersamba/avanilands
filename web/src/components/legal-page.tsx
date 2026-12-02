import type { Metadata } from "next";
import Link from "next/link";

import { CompanyDetails } from "@/components/company-details";
import { PageHero } from "@/components/page-hero";
import { Container } from "@/components/ui";
import { dict, i18n, type Lang } from "@/i18n";
import { localizeLegal } from "@/i18n/legal-te";
import { pageAlternates } from "@/i18n/seo";
import { type LegalContent, type LegalKey, paragraphs } from "@/lib/content";
import { getSiteContent, getSiteSettings } from "@/lib/data";

const paths: Record<LegalKey, string> = { terms: "/terms", privacy: "/privacy", disclaimer: "/disclaimer" };

export function legalMetadata(page: LegalKey, lang: Lang): Metadata {
  return { title: dict(lang).legal[page], alternates: pageAlternates(lang, paths[page]) };
}

/** Terms, Privacy and Disclaimer (text from the admin panel), in English or Telugu. */
export async function LegalPage({
  page,
  lang,
  preview,
}: {
  page: LegalKey;
  lang: Lang;
  /** Unpublished text, for the admin's preview page. */
  preview?: LegalContent;
}) {
  const [settings, site] = await Promise.all([getSiteSettings(), preview ? null : getSiteContent()]);
  const content = localizeLegal(page, preview ?? site!.legal[page], lang);
  const { t, lp } = i18n(lang);
  return (
    <>
      <PageHero title={content.title} crumbs={[{ href: lp(paths[page]), label: content.title }]} lang={lang} />
      <Container className="max-w-3xl py-10 sm:py-14">
        {lang !== "en" && (
          // A translation for convenience: the English text is the binding one.
          <p className="rounded-xl bg-sand-light/60 px-4 py-3 text-sm text-forest-dark">
            {content.translated ? t.legal.translationNote : t.legal.partlyEnglish}{" "}
            <Link href={paths[page]} hrefLang="en" lang="en" className="font-semibold underline">
              {t.legal.readEnglish}
            </Link>
          </p>
        )}
        <div className={lang !== "en" ? "mt-8 space-y-8" : "space-y-8"}>
          {content.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="font-serif text-2xl text-forest">{section.heading}</h2>
              {paragraphs(section.text).map((text) => (
                <p key={text} className="mt-3 leading-relaxed text-ink/80">
                  {text}
                </p>
              ))}
            </section>
          ))}
        </div>
        <CompanyDetails settings={settings} lang={lang} className="mt-12 border-t border-line pt-6 text-ink/70" />
      </Container>
    </>
  );
}
