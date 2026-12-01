import { X } from "lucide-react";
import Link from "next/link";

import { type FilterOptions, filterChips } from "@/components/listing/filter-labels";
import { dict, type Lang } from "@/i18n";
import { emptyFilters, type ListingFilters, listingHref } from "@/lib/listing";

/** Removable chips for each active filter. Plain links, so they work without JavaScript. */
export function ActiveFilters({
  filters,
  options,
  lang = "en",
}: {
  filters: ListingFilters;
  options: FilterOptions;
  lang?: Lang;
}) {
  const chips = filterChips(filters, options, lang);
  const t = dict(lang).filters;
  if (chips.length === 0) return null;
  return (
    <ul className="mb-6 flex flex-wrap items-center gap-2" aria-label={t.active}>
      {chips.map((chip) => (
        <li key={chip.label}>
          <Link
            href={listingHref(chip.without, undefined, lang)}
            scroll={false}
            className="inline-flex items-center gap-1.5 rounded-full border border-forest/20 bg-white px-3 py-1.5 text-sm text-forest hover:border-forest"
            aria-label={t.removeChip(chip.label)}
          >
            {chip.label}
            <X className="h-3.5 w-3.5" aria-hidden />
          </Link>
        </li>
      ))}
      <li>
        <Link
          href={listingHref({ ...emptyFilters, sort: filters.sort }, undefined, lang)}
          scroll={false}
          className="px-2 py-1.5 text-sm font-semibold text-sand-dark hover:text-forest"
        >
          {t.clearAll}
        </Link>
      </li>
    </ul>
  );
}
