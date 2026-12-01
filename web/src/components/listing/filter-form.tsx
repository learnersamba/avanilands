"use client";

import { Search } from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import { useRef } from "react";

import type { FilterOptions } from "@/components/listing/filter-labels";
import { useLang } from "@/i18n/client";
import { typeName } from "@/i18n/terms";
import { facingLabel, formatRupeesShort } from "@/lib/format";
import { facings, type ListingFilters, parseListingParams } from "@/lib/listing";

const budgetSteps = [1000000, 2500000, 5000000, 7500000, 10000000, 20000000, 50000000];

const roadWidths = [20, 30, 40, 60, 80];

const unitOptions = ["sq_yd", "sq_ft", "cent", "gunta", "acre"] as const;

/** The filters as they are in the form right now. */
export function readFilterForm(form: HTMLFormElement, current: ListingFilters): ListingFilters {
  const read = parseListingParams(new URLSearchParams(new FormData(form) as unknown as Record<string, string>));
  return { ...read, sort: current.sort, page: 1 };
}

/**
 * Every filter as a plain GET form to /land (works without JavaScript).
 * `onChange` receives the new filters: immediately for clicks and choices,
 * and when a typed field is left or Enter is pressed.
 */
export function FilterForm({
  filters,
  options,
  onChange,
  idPrefix,
  footer,
}: {
  filters: ListingFilters;
  options: FilterOptions;
  onChange: (next: ListingFilters) => void;
  idPrefix: string;
  footer?: ReactNode;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const { lang, t, lp } = useLang();
  const f = t.filters;
  const changed = () => formRef.current && onChange(readFilterForm(formRef.current, filters));
  const typed = (target: EventTarget) =>
    target instanceof HTMLInputElement && (target.type === "text" || target.type === "number" || target.type === "search");

  const label = "mb-2 block text-sm font-semibold text-ink";
  const field = "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm focus:border-forest focus:outline-none";
  const check = "flex cursor-pointer items-center gap-2.5 py-1.5 text-sm";
  const availabilityValue = filters.availability.join(",");

  return (
    <form
      ref={formRef}
      action={lp("/land")}
      method="get"
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        changed();
      }}
      onChange={(event) => {
        if (!typed(event.target)) changed();
      }}
      onBlur={(event) => {
        if (typed(event.target)) changed();
      }}
      className="space-y-7"
    >
      {filters.sort !== "newest" && <input type="hidden" name="sort" value={filters.sort} />}

      <div>
        <label htmlFor={`${idPrefix}-q`} className={label}>
          {f.search}
        </label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
          <input
            id={`${idPrefix}-q`}
            name="q"
            type="search"
            defaultValue={filters.q}
            maxLength={100}
            placeholder={f.searchPlaceholder}
            className={`${field} pl-9`}
          />
        </div>
      </div>

      <fieldset>
        <legend className={label}>{f.type}</legend>
        {options.types.map((type) => (
          <label key={type.id} className={check}>
            <input
              type="checkbox"
              name="type"
              value={type.seo_slug}
              defaultChecked={filters.types.includes(type.seo_slug)}
              className="h-4 w-4 accent-forest"
            />
            {typeName(type.name, lang)}
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend className={label}>{f.location}</legend>
        {options.locations.map((location) => (
          <label key={location.id} className={check}>
            <input
              type="checkbox"
              name="city"
              value={location.slug}
              defaultChecked={filters.cities.includes(location.slug)}
              className="h-4 w-4 accent-forest"
            />
            <span className="flex-1">{location.city}</span>
            <span className="text-xs text-muted">{location.count}</span>
          </label>
        ))}
      </fieldset>

      <fieldset>
        <legend className={label}>{f.budget}</legend>
        <div className="grid grid-cols-2 gap-2">
          <select name="min" defaultValue={filters.min ?? ""} aria-label={f.minBudget} className={field}>
            <option value="">{f.noMin}</option>
            {budgetSteps.map((step) => (
              <option key={step} value={step}>{formatRupeesShort(step, lang)}</option>
            ))}
          </select>
          <select name="max" defaultValue={filters.max ?? ""} aria-label={f.maxBudget} className={field}>
            <option value="">{f.noMax}</option>
            {budgetSteps.map((step) => (
              <option key={step} value={step}>{formatRupeesShort(step, lang)}</option>
            ))}
          </select>
        </div>
      </fieldset>

      <fieldset>
        <legend className={label}>{f.area}</legend>
        <div className="grid grid-cols-[1fr_1fr_auto] gap-2">
          <input
            name="area_min"
            type="number"
            min={0}
            step="any"
            inputMode="decimal"
            defaultValue={filters.areaMin ?? ""}
            placeholder={f.min}
            aria-label={f.minArea}
            className={field}
          />
          <input
            name="area_max"
            type="number"
            min={0}
            step="any"
            inputMode="decimal"
            defaultValue={filters.areaMax ?? ""}
            placeholder={f.max}
            aria-label={f.maxArea}
            className={field}
          />
          <select name="unit" defaultValue={filters.unit} aria-label={f.unit} className={`${field} w-24`}>
            {unitOptions.map((unit) => (
              <option key={unit} value={unit}>{t.units[unit].many}</option>
            ))}
          </select>
        </div>
      </fieldset>

      <div>
        <label htmlFor={`${idPrefix}-road`} className={label}>
          {f.road}
        </label>
        <select id={`${idPrefix}-road`} name="road" defaultValue={filters.road ?? ""} className={field}>
          <option value="">{f.anyRoad}</option>
          {roadWidths.map((width) => (
            <option key={width} value={width}>{f.roadWidth(width)}</option>
          ))}
        </select>
      </div>

      <fieldset>
        <legend className={label}>{f.facing}</legend>
        <div className="grid grid-cols-2 gap-x-3">
          {facings.map((facing) => (
            <label key={facing} className={check}>
              <input
                type="checkbox"
                name="facing"
                value={facing}
                defaultChecked={filters.facings.includes(facing)}
                className="h-4 w-4 accent-forest"
              />
              {facingLabel(facing, lang)}
            </label>
          ))}
        </div>
      </fieldset>

      {options.amenities.length > 0 && (
        <details open={filters.amenities.length > 0} className="group">
          <summary className={`${label} flex cursor-pointer items-center justify-between`}>
            {f.amenities}
            <span className="text-xs font-normal text-muted group-open:hidden">{f.showAmenities}</span>
          </summary>
          <fieldset>
          <legend className="sr-only">{f.amenities}</legend>
          {options.amenities.map((amenity) => (
            <label key={amenity.id} className={check}>
              <input
                type="checkbox"
                name="amenity"
                value={amenity.id}
                defaultChecked={filters.amenities.includes(amenity.id)}
                className="h-4 w-4 accent-forest"
              />
              {amenity.name}
            </label>
          ))}
          </fieldset>
        </details>
      )}

      <fieldset>
        <legend className={label}>{f.show}</legend>
        {[
          { value: "", label: f.availableReserved },
          { value: "available", label: f.availableOnly },
          { value: "available,reserved,sold", label: f.includeSold },
        ].map((option) => (
          <label key={option.label} className={check}>
            <input
              type="radio"
              name="avail"
              value={option.value}
              defaultChecked={availabilityValue === option.value}
              className="h-4 w-4 accent-forest"
            />
            {option.label}
          </label>
        ))}
        <label className={`${check} mt-2`}>
          <input type="checkbox" name="approved" value="1" defaultChecked={filters.approved} className="h-4 w-4 accent-forest" />
          {f.approvedOnly}
        </label>
      </fieldset>

      {footer}
      {/* Pressing Enter in a field needs a submit button in the form. */}
      <button type="submit" className="sr-only">
        {f.apply}
      </button>
      {/* Without JavaScript the changes can't apply by themselves, so show the button. */}
      <noscript>
        <button type="submit" className="w-full rounded-lg bg-forest px-4 py-3 text-sm font-semibold text-white">
          {f.apply}
        </button>
      </noscript>
    </form>
  );
}
