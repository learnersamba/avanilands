import type { Metadata } from "next";
import { Suspense } from "react";

import { listingTitle } from "@/components/listing/filter-labels";
import { getFilterOptions, ListingSkeleton, ListingView } from "@/components/listing/listing-view";
import { PageHero } from "@/components/page-hero";
import { dict, i18n, type Lang } from "@/i18n";
import { pageAlternates } from "@/i18n/seo";
import { hasFilters, listingHref, parseListingParams } from "@/lib/listing";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function landMetadata(searchParams: SearchParams, lang: Lang): Promise<Metadata> {
  const filters = parseListingParams(await searchParams);
  const options = await getFilterOptions();
  const t = dict(lang).listing;
  const title = listingTitle(filters, options, lang);
  const page = filters.page > 1 ? t.pageSuffix(filters.page) : "";
  // One address per result set; sorting doesn't make a new page.
  const path = listingHref(filters, { sort: false });
  return {
    title: `${title}${page}`,
    description: t.metaDescription,
    alternates: pageAlternates(lang, path),
    // Filter combinations are endless: Google indexes the main list and the
    // landing pages (/plots-for-sale/<city> …) and follows links from the rest.
    robots: hasFilters(filters) || filters.sort !== "newest" ? { index: false, follow: true } : undefined,
  };
}

/** /land and /te/land: every property, with filters in the address. */
export function LandPage({ searchParams, lang }: { searchParams: SearchParams; lang: Lang }) {
  const { t, lp } = i18n(lang);
  const crumbs = [{ href: lp("/land"), label: t.listing.crumb }];
  return (
    <Suspense
      fallback={
        <>
          <PageHero compact title={t.listing.crumb} subtitle={t.listing.subtitle} crumbs={crumbs} lang={lang} />
          <ListingSkeleton />
        </>
      }
    >
      <Results searchParams={searchParams} lang={lang} crumbs={crumbs} />
    </Suspense>
  );
}

async function Results({
  searchParams,
  lang,
  crumbs,
}: {
  searchParams: SearchParams;
  lang: Lang;
  crumbs: { href: string; label: string }[];
}) {
  const filters = parseListingParams(await searchParams);
  const options = await getFilterOptions();
  const { t } = i18n(lang);
  return (
    <>
      <PageHero compact title={listingTitle(filters, options, lang)} subtitle={t.listing.subtitle} crumbs={crumbs} lang={lang} />
      <ListingView filters={filters} lang={lang} />
    </>
  );
}
