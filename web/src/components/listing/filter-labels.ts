import type { Amenity, LocationSummary, PropertyType } from "@/lib/data";
import { dict, type Lang } from "@/i18n";
import { typeName } from "@/i18n/terms";
import { facingLabel, formatNumber, formatRupeesShort, unitLabel } from "@/lib/format";
import { type ListingFilters, withChanges } from "@/lib/listing";

export type FilterOptions = {
  types: PropertyType[];
  locations: LocationSummary[];
  amenities: Amenity[];
  /** Unsold land per type (seo_slug), shown next to each type. */
  typeCounts?: Record<string, number>;
};

export type Chip = { label: string; without: ListingFilters };

/** One removable chip per active filter, each with the filters it leaves. */
export function filterChips(filters: ListingFilters, options: FilterOptions, lang: Lang = "en"): Chip[] {
  const chips: Chip[] = [];
  const t = dict(lang).filters;
  const r = (value: number) => formatRupeesShort(value, lang);
  if (filters.q) chips.push({ label: `“${filters.q}”`, without: withChanges(filters, { q: "" }) });
  for (const slug of filters.types) {
    const found = options.types.find((type) => type.seo_slug === slug)?.name;
    const name = found ? typeName(found, lang) : slug;
    chips.push({ label: name, without: withChanges(filters, { types: filters.types.filter((t) => t !== slug) }) });
  }
  for (const slug of filters.cities) {
    const name = options.locations.find((l) => l.slug === slug)?.city ?? slug;
    chips.push({ label: name, without: withChanges(filters, { cities: filters.cities.filter((c) => c !== slug) }) });
  }
  if (filters.min != null || filters.max != null) {
    const label =
      filters.min != null && filters.max != null
        ? `${r(filters.min)} – ${r(filters.max)}`
        : filters.min != null
          ? t.from(r(filters.min))
          : t.upTo(r(filters.max!));
    chips.push({ label, without: withChanges(filters, { min: null, max: null }) });
  }
  if (filters.areaMin != null || filters.areaMax != null) {
    const unit = unitLabel(filters.unit, lang);
    const label =
      filters.areaMin != null && filters.areaMax != null
        ? `${formatNumber(filters.areaMin)}–${formatNumber(filters.areaMax)} ${unit}`
        : filters.areaMin != null
          ? `${formatNumber(filters.areaMin)}+ ${unit}`
          : t.upTo(`${formatNumber(filters.areaMax!)} ${unit}`);
    chips.push({ label, without: withChanges(filters, { areaMin: null, areaMax: null }) });
  }
  if (filters.road != null) {
    chips.push({ label: t.roadChip(formatNumber(filters.road)), without: withChanges(filters, { road: null }) });
  }
  for (const facing of filters.facings) {
    chips.push({
      label: t.facingChip(facingLabel(facing, lang)),
      without: withChanges(filters, { facings: filters.facings.filter((f) => f !== facing) }),
    });
  }
  for (const availability of filters.availability) {
    chips.push({
      label: dict(lang).status[availability],
      without: withChanges(filters, { availability: filters.availability.filter((a) => a !== availability) }),
    });
  }
  for (const id of filters.amenities) {
    const name = options.amenities.find((a) => a.id === id)?.name ?? t.amenity(id);
    chips.push({ label: name, without: withChanges(filters, { amenities: filters.amenities.filter((a) => a !== id) }) });
  }
  if (filters.approved) chips.push({ label: t.approvedChip, without: withChanges(filters, { approved: false }) });
  return chips;
}

/** "Plots for sale in Anakapalli" style heading for the current filters. */
export function listingTitle(filters: ListingFilters, options: FilterOptions, lang: Lang = "en"): string {
  const type =
    filters.types.length === 1 ? options.types.find((t) => t.seo_slug === filters.types[0])?.name : undefined;
  const city =
    filters.cities.length === 1 ? options.locations.find((l) => l.slug === filters.cities[0])?.city : undefined;
  const t = dict(lang).listing;
  return t.title(t.what(type ? typeName(type, lang) : null), city ?? null);
}
