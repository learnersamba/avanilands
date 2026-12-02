"use client";

import { ChevronDown, Search } from "lucide-react";
import type { FormEvent, ReactNode } from "react";
import { useRef, useState } from "react";

import type { FilterOptions } from "@/components/listing/filter-labels";
import { SearchSelect } from "@/components/search-select";
import { useLang } from "@/i18n/client";
import { typeName } from "@/i18n/terms";
import { facingLabel, formatRupeesShort } from "@/lib/format";
import { facings, type ListingFilters, parseListingParams } from "@/lib/listing";

const budgetSteps = [1000000, 2500000, 5000000, 7500000, 10000000, 20000000, 50000000];

const roadWidths = [20, 30, 40, 60, 80];

const unitOptions = ["sq_yd", "sq_ft", "cent", "gunta", "acre"] as const;

/** Common sizes to pick from, in each unit. */
const areaSteps: Record<(typeof unitOptions)[number], number[]> = {
  sq_yd: [100, 150, 200, 300, 500, 1000, 2000, 5000],
  sq_ft: [900, 1200, 1800, 2400, 4500, 10000, 20000, 43560],
  cent: [2, 5, 10, 25, 50, 100, 200],
  gunta: [2, 5, 10, 20, 40, 80],
  acre: [0.5, 1, 2, 3, 5, 10, 25],
};

/** The steps, plus the current value when it is not one of them (typed in the address). */
function withCurrent(steps: number[], current: number | null | undefined) {
  return current != null && !steps.includes(current) ? [...steps, current].sort((a, b) => a - b) : steps;
}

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
  // A styled dropdown's hidden input is updated once React has drawn the pick.
  const changedSoon = () => window.setTimeout(changed, 0);
  // Searching applies while typing, after a short pause.
  const typingTimer = useRef(0);
  const typed = (target: EventTarget) =>
    target instanceof HTMLInputElement && (target.type === "text" || target.type === "number" || target.type === "search");
  const [unit, setUnit] = useState<(typeof unitOptions)[number]>(
    (unitOptions as readonly string[]).includes(filters.unit) ? (filters.unit as (typeof unitOptions)[number]) : "sq_yd",
  );
  const [unitChanged, setUnitChanged] = useState(false);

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
        if (typed(event.target)) {
          window.clearTimeout(typingTimer.current);
          changed();
        }
      }}
      onInput={(event) => {
        if (!typed(event.target)) return;
        window.clearTimeout(typingTimer.current);
        typingTimer.current = window.setTimeout(changed, 600);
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
        {options.types.map((type) => {
          const count = options.typeCounts?.[type.seo_slug] ?? null;
          const checked = filters.types.includes(type.seo_slug);
          // No land of this type: shown greyed out, so nobody lands on an empty list.
          const empty = count === 0 && !checked;
          return (
            <label key={type.id} className={`${check} ${empty ? "cursor-not-allowed opacity-45" : ""}`}>
              <input
                type="checkbox"
                name="type"
                value={type.seo_slug}
                defaultChecked={checked}
                disabled={empty}
                className="h-4 w-4 accent-forest"
              />
              <span className="flex-1">{typeName(type.name, lang)}</span>
              {count != null && <span className="text-xs text-muted">{count}</span>}
            </label>
          );
        })}
      </fieldset>

      <fieldset>
        <legend className={label}>{f.location}</legend>
        {options.locations.map((location) => {
          const checked = filters.cities.includes(location.slug);
          const empty = location.count === 0 && !checked;
          return (
            <label key={location.id} className={`${check} ${empty ? "cursor-not-allowed opacity-45" : ""}`}>
              <input
                type="checkbox"
                name="city"
                value={location.slug}
                defaultChecked={checked}
                disabled={empty}
                className="h-4 w-4 accent-forest"
              />
              <span className="flex-1">{location.city}</span>
              <span className="text-xs text-muted">{location.count}</span>
            </label>
          );
        })}
      </fieldset>

      <fieldset>
        <legend className={label}>{f.budget}</legend>
        <div className="grid grid-cols-2 gap-2">
          <SearchSelect
            variant="field"
            name="min"
            label={f.minBudget}
            defaultValue={filters.min != null ? String(filters.min) : ""}
            onChange={changedSoon}
            options={[
              { value: "", label: f.noMin },
              ...withCurrent(budgetSteps, filters.min).map((step) => ({
                value: String(step),
                label: formatRupeesShort(step, lang),
              })),
            ]}
          />
          <SearchSelect
            variant="field"
            name="max"
            label={f.maxBudget}
            defaultValue={filters.max != null ? String(filters.max) : ""}
            onChange={changedSoon}
            options={[
              { value: "", label: f.noMax },
              ...withCurrent(budgetSteps, filters.max).map((step) => ({
                value: String(step),
                label: formatRupeesShort(step, lang),
              })),
            ]}
          />
        </div>
      </fieldset>

      <fieldset>
        <legend className={label}>{f.area}</legend>
        {/* Same style as the budget: common sizes in the chosen unit. A new unit
            starts both sizes again. */}
        <div className="grid grid-cols-2 gap-2">
          <SearchSelect
            variant="field"
            className="col-span-2"
            name="unit"
            label={f.unit}
            defaultValue={unit}
            onChange={(next) => {
              setUnit(next as (typeof unitOptions)[number]);
              setUnitChanged(true);
              changedSoon();
            }}
            options={unitOptions.map((option) => ({ value: option, label: t.units[option].many }))}
          />
          {(["min", "max"] as const).map((end) => {
            const current = unitChanged ? null : end === "min" ? filters.areaMin : filters.areaMax;
            return (
              <SearchSelect
                key={`${end}-${unit}`}
                variant="field"
                name={end === "min" ? "area_min" : "area_max"}
                label={end === "min" ? f.minArea : f.maxArea}
                defaultValue={current != null ? String(current) : ""}
                onChange={changedSoon}
                options={[
                  { value: "", label: end === "min" ? f.min : f.max },
                  ...withCurrent(areaSteps[unit], current).map((step) => ({
                    value: String(step),
                    label: step.toLocaleString("en-IN"),
                  })),
                ]}
              />
            );
          })}
        </div>
      </fieldset>

      <fieldset>
        <legend className={label}>{f.road}</legend>
        <SearchSelect
          variant="field"
          name="road"
          label={f.road}
          defaultValue={filters.road != null ? String(filters.road) : ""}
          onChange={changedSoon}
          options={[
            { value: "", label: f.anyRoad },
            ...withCurrent(roadWidths, filters.road).map((width) => ({ value: String(width), label: f.roadWidth(width) })),
          ]}
        />
      </fieldset>

      <fieldset>
        <legend className={label}>{f.facing}</legend>
        {/* Tap chips instead of eight checkbox rows. */}
        <div className="flex flex-wrap gap-2">
          {facings.map((facing) => (
            <label
              key={facing}
              className="cursor-pointer rounded-full border border-line px-3 py-1.5 text-sm text-ink/80 transition-colors hover:border-forest/50 has-[:checked]:border-forest has-[:checked]:bg-forest/10 has-[:checked]:font-medium has-[:checked]:text-forest-dark has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-sand/60"
            >
              <input
                type="checkbox"
                name="facing"
                value={facing}
                defaultChecked={filters.facings.includes(facing)}
                className="sr-only"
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
            <span className="flex items-center gap-1 text-xs font-medium text-forest-light">
              <span className="group-open:hidden">{f.showAmenities(options.amenities.length)}</span>
              <span className="hidden group-open:inline">{f.hideAmenities}</span>
              <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" aria-hidden />
            </span>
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
