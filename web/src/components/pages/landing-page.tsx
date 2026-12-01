import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { getFilterOptions, ListingSkeleton, ListingView } from "@/components/listing/listing-view";
import { PageHero } from "@/components/page-hero";
import { dict, i18n, type Lang } from "@/i18n";
import { pageAlternates } from "@/i18n/seo";
import { typeName } from "@/i18n/terms";
import { getLandingCombos, searchListing } from "@/lib/data";
import { emptyFilters, type ListingFilters, toSearchArgs } from "@/lib/listing";

/**
 * Landing pages for search engines and sharing (English and /te):
 *   /land-for-sale/<city>            every type in a place
 *   /<type seo slug>-for-sale/<city> e.g. /plots-for-sale/visakhapatnam
 * Anything else under /<something>/<something> is "not found".
 */

const ALL = "land";

type Params = Promise<{ landing: string; city: string }>;

export async function landingStaticParams() {
  const combos = await getLandingCombos();
  const cities = [...new Set(combos.map((c) => c.location_slug))];
  const params = [
    ...cities.map((city) => ({ landing: `${ALL}-for-sale`, city })),
    ...combos.map((c) => ({ landing: `${c.type_seo_slug}-for-sale`, city: c.location_slug })),
  ];
  // Cache Components needs at least one entry, or the build fails while
  // nothing is listed yet (e.g. a fresh production database). The placeholder
  // matches no place, so it renders "not found".
  return params.length > 0 ? params : [{ landing: `${ALL}-for-sale`, city: "_none" }];
}

type Landing = {
  filters: ListingFilters;
  title: string;
  intro: string;
  city: string;
};

async function resolveLanding(landing: string, citySlug: string, lang: Lang): Promise<Landing | null> {
  const match = /^([a-z0-9-]+)-for-sale$/.exec(landing);
  if (!match) return null;
  const options = await getFilterOptions();
  const location = options.locations.find((l) => l.slug === citySlug);
  const type = match[1] === ALL ? null : options.types.find((t) => t.seo_slug === match[1]);
  if (!location || type === undefined) return null;

  const t = dict(lang).listing;
  const what = t.what(type ? typeName(type.name, lang) : null);
  return {
    filters: { ...emptyFilters, cities: [location.slug], types: type ? [type.seo_slug] : [] },
    title: t.title(what, location.city),
    // The place description is admin text (English); Telugu pages use the standard line.
    intro: (lang === "en" ? location.description : null) ?? t.landingIntro(what, location.city, location.district),
    city: location.city,
  };
}

export async function landingMetadata(params: Params, lang: Lang): Promise<Metadata> {
  const { landing, city } = await params;
  const page = await resolveLanding(landing, city, lang);
  const t = dict(lang);
  if (!page) return { title: t.notFound.title, robots: { index: false } };
  const options = await getFilterOptions();
  const { total } = await searchListing(toSearchArgs(page.filters, options, 1));
  return {
    title: page.title,
    description: t.listing.landingDescription(total, page.title),
    alternates: pageAlternates(lang, `/${landing}/${city}`),
    // Keep empty landing pages out of search results until land is listed there.
    robots: total === 0 ? { index: false, follow: true } : undefined,
  };
}

export function LandingPage({ params, lang }: { params: Params; lang: Lang }) {
  return (
    <Suspense fallback={<ListingSkeleton />}>
      <LandingContent params={params} lang={lang} />
    </Suspense>
  );
}

async function LandingContent({ params, lang }: { params: Params; lang: Lang }) {
  const { landing, city } = await params;
  const page = await resolveLanding(landing, city, lang);
  if (!page) notFound();
  const { t, lp } = i18n(lang);
  return (
    <>
      <PageHero
        title={page.title}
        subtitle={page.intro}
        crumbs={[
          { href: lp("/land"), label: t.listing.crumb },
          { href: lp(`/land-for-sale/${city}`), label: page.city },
        ]}
        lang={lang}
      />
      <ListingView filters={page.filters} lang={lang} />
    </>
  );
}
