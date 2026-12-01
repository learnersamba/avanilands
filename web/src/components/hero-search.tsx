import { Search } from "lucide-react";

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
 * A plain GET form to /land, so it works before JavaScript loads.
 * Field names match the listing's address: ?city=…&type=…&budget=…
 */
export function HeroSearch({
  locations,
  types,
  lang = "en",
}: {
  locations: LocationSummary[];
  types: PropertyType[];
  lang?: Lang;
}) {
  const { t, lp } = i18n(lang);
  const select =
    "w-full appearance-none rounded-md border-0 bg-transparent px-0 pb-1 pt-0 text-base text-ink focus:outline-none";
  const field = "block rounded-md px-4 py-2.5 focus-within:bg-paper";
  const label = "block text-xs font-medium text-muted";
  return (
    <form
      action={lp("/land")}
      method="get"
      role="search"
      aria-label={t.search.label}
      className="grid gap-1 rounded-lg bg-white p-2 text-ink shadow-[0_24px_50px_-24px_rgba(0,0,0,0.55)] sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto] lg:divide-x lg:divide-line"
    >
      <label className={field}>
        <span className={label}>{t.search.location}</span>
        <select name="city" defaultValue="" className={select}>
          <option value="">{t.search.anyLocation}</option>
          {locations.map((location) => (
            <option key={location.id} value={location.slug}>
              {location.city}
            </option>
          ))}
        </select>
      </label>
      <label className={field}>
        <span className={label}>{t.search.type}</span>
        <select name="type" defaultValue="" className={select}>
          <option value="">{t.search.anyType}</option>
          {types.map((type) => (
            <option key={type.id} value={type.seo_slug}>
              {typeName(type.name, lang)}
            </option>
          ))}
        </select>
      </label>
      <label className={field}>
        <span className={label}>{t.search.budget}</span>
        <select name="budget" defaultValue="" className={select}>
          <option value="">{t.search.anyBudget}</option>
          {budgets(lang).map((budget) => (
            <option key={budget.value} value={budget.value}>
              {budget.label}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        className="inline-flex items-center justify-center gap-2 rounded-md bg-sand px-7 py-3.5 font-heading text-base font-semibold text-forest-dark transition-colors hover:bg-[#C29F2E] sm:col-span-2 lg:col-span-1 lg:!border-l-0"
      >
        {t.search.submit} <Search className="h-4 w-4" aria-hidden />
      </button>
    </form>
  );
}
