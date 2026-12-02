import { Search } from "lucide-react";

import { SearchSelect } from "@/components/search-select";

import { i18n, type Lang } from "@/i18n";
import { typeName } from "@/i18n/terms";
import type { LocationSummary, PropertyType } from "@/lib/data";
import { formatRupeesShort } from "@/lib/format";

/** Budget choices → `max` (and `min`) in rupees for /land. */
export function budgets(lang: Lang = "en") {
  const { t } = i18n(lang);
  const r = (value: number) => formatRupeesShort(value, lang);
  return [
    { value: "0-2500000", label: t.search.upTo(r(2500000)) },
    { value: "2500000-5000000", label: `${r(2500000)} – ${r(5000000)}` },
    { value: "5000000-10000000", label: `${r(5000000)} – ${r(10000000)}` },
    { value: "10000000-", label: t.search.above(r(10000000)) },
  ];
}

/**
 * A GET form to /land. Field names match the listing's address:
 * ?city=…&type=…&budget=…
 */
export function HeroSearch({
  locations,
  types,
  typeCounts,
  lang = "en",
}: {
  locations: LocationSummary[];
  types: PropertyType[];
  /** Unsold land per type (seo_slug), shown next to each type. */
  typeCounts?: Record<string, number>;
  lang?: Lang;
}) {
  const { t, lp } = i18n(lang);
  const count = (n: number | undefined) => (n ? t.home.typeCount(n) : undefined);
  return (
    <form
      action={lp("/land")}
      method="get"
      role="search"
      aria-label={t.search.label}
      className="grid gap-1 rounded-lg bg-white p-2 text-ink shadow-[0_24px_50px_-24px_rgba(0,0,0,0.55)] sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:divide-x lg:divide-line"
    >
      <SearchSelect
        name="city"
        label={t.search.location}
        options={[
          { value: "", label: t.search.anyLocation },
          ...locations.map((location) => ({
            value: location.slug,
            label: location.city,
            note: count(location.count),
          })),
        ]}
      />
      <SearchSelect
        name="type"
        label={t.search.type}
        options={[
          { value: "", label: t.search.anyType },
          ...types.map((type) => ({
            value: type.seo_slug,
            label: typeName(type.name, lang),
            note: count(typeCounts?.[type.seo_slug]),
          })),
        ]}
      />
      <SearchSelect
        name="budget"
        label={t.search.budget}
        options={[{ value: "", label: t.search.anyBudget }, ...budgets(lang)]}
      />
      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 rounded-md bg-sand px-7 py-3.5 font-heading text-base font-semibold text-forest-dark transition-colors hover:bg-[#C29F2E] sm:col-span-2 lg:col-span-1 lg:!border-l-0"
      >
        {t.search.submit} <Search className="h-4 w-4" aria-hidden />
      </button>
    </form>
  );
}
