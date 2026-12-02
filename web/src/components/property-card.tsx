import { ArrowRight, BadgeCheck, MapPin, Ruler, Star } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { SaveButton } from "@/components/account/save-button";
import { features } from "@/lib/features";
import { CompareButton } from "@/components/compare/compare-button";
import { StatusBadge, StatusRibbon } from "@/components/ui";
import type { PropertyCardData } from "@/lib/data";
import { i18n, type Lang } from "@/i18n";
import { typeName } from "@/i18n/terms";
import { approvalLabel, formatArea, formatRupees, formatRupeesShort, formatSqft, placeLabel, unitLabel } from "@/lib/format";
import { mediaUrl } from "@/lib/media";

/** The listing card (redesign Nov 2026): photo, approval, title, place, price with rate. */
export function PropertyCard({
  property,
  priority = false,
  compare = true,
  lang = "en",
}: {
  property: PropertyCardData;
  priority?: boolean;
  /** Show "Compare": only worth it when there is more than one property to compare. */
  compare?: boolean;
  lang?: Lang;
}) {
  const { t, lp } = i18n(lang);
  const href = lp(`/land/${property.slug}`);
  const hasHoverPhoto = Boolean(property.cover_medium && property.hover_thumb && property.hover_medium);
  const place = placeLabel(property.locality, property.city);
  const sqft = property.area_unit === "sq_ft" ? null : formatSqft(property.area_sqft, lang);
  const approved = property.approval_type && property.approval_type !== "not_applicable";
  const onRequest = property.price_type === "on_request" || property.price == null;
  const rate =
    property.price_per_unit != null && property.price_per_unit_unit
      ? `${formatRupees(property.price_per_unit)} / ${unitLabel(property.price_per_unit_unit, lang)}`
      : null;
  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-xl border bg-white transition-[border-color,box-shadow,transform] hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-24px_rgba(11,59,46,0.45)] ${
        property.availability === "sold"
          ? "border-sold/50 ring-1 ring-sold/30"
          : property.availability === "reserved"
            ? "border-reserved/50 ring-1 ring-reserved/30"
            : "border-line hover:border-forest-dark/20"
      }`}
    >
      <div className="relative">
        <Link href={href} className="relative block aspect-[4/3] overflow-hidden bg-forest-dark [perspective:1400px]">
          {hasHoverPhoto ? (
            // Hovered (mouse only), the photo flips over like a card to show the
            // next one. With "reduce motion" on, the cover simply stays.
            <div className="relative h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.45,0.05,0.25,1)] [transform-style:preserve-3d] motion-safe:group-hover:[transform:rotateY(180deg)]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mediaUrl(property.cover_medium!)}
                srcSet={`${mediaUrl(property.cover_thumb!)} 400w, ${mediaUrl(property.cover_medium!)} 1200w`}
                sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                alt={property.cover_alt}
                loading={priority ? "eager" : "lazy"}
                fetchPriority={priority ? "high" : "auto"}
                width={400}
                height={300}
                className="absolute inset-0 h-full w-full object-cover [backface-visibility:hidden]"
              />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mediaUrl(property.hover_medium!)}
                srcSet={`${mediaUrl(property.hover_thumb!)} 400w, ${mediaUrl(property.hover_medium!)} 1200w`}
                sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                alt=""
                loading="lazy"
                width={400}
                height={300}
                className="absolute inset-0 h-full w-full object-cover [backface-visibility:hidden] [transform:rotateY(180deg)]"
              />
            </div>
          ) : property.cover_thumb && property.cover_medium ? (
            // Photos are already sized (400 / 1200 px WebP), so a plain <img> with srcset is enough.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={mediaUrl(property.cover_medium)}
              srcSet={`${mediaUrl(property.cover_thumb)} 400w, ${mediaUrl(property.cover_medium)} 1200w`}
              sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
              alt={property.cover_alt}
              loading={priority ? "eager" : "lazy"}
              fetchPriority={priority ? "high" : "auto"}
              width={400}
              height={300}
              className="h-full w-full object-cover transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04]"
            />
          ) : (
            <div className="bg-contours flex h-full items-center justify-center bg-forest-dark text-sm text-sand-light/80">
              {t.card.noPhoto}
            </div>
          )}
          <StatusRibbon status={property.availability} size="sm" lang={lang} />
          <div className={`absolute top-3 flex gap-2 ${property.availability === "available" ? "left-3" : "left-24"}`}>
            {property.is_featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-forest-dark/90 px-2.5 py-1 font-heading text-[11px] font-semibold text-sand">
                <Star className="h-3 w-3 fill-sand text-sand" aria-hidden /> {t.card.featured}
              </span>
            )}
          </div>
          {approved && (
            <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-forest-dark shadow-sm">
              <BadgeCheck className="h-3.5 w-3.5 text-forest-light" aria-hidden />
              {approvalLabel(property.approval_type, lang)}
            </span>
          )}
        </Link>
        <div className="absolute right-3 top-3 flex items-center gap-2">
          {features.customerAccounts && <SaveButton propertyId={property.id} code={property.code} />}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="flex items-center justify-between gap-3 text-xs leading-none text-muted">
          <span className="font-heading font-semibold uppercase tracking-[0.08em] text-sand-dark">{typeName(property.type_name, lang)}</span>
          <StatusBadge status={property.availability} lang={lang} />
        </p>
        <h3 className="mt-2 line-clamp-2 font-heading text-[1.1rem] font-bold leading-snug text-forest-dark" title={property.title}>
          <Link href={href} className="hover:text-forest-light">
            {property.title}
          </Link>
        </h3>
        <p className="mt-2 flex items-center gap-1.5 text-sm text-ink/80">
          <MapPin className="h-4 w-4 shrink-0 text-sand-dark" strokeWidth={1.75} aria-hidden />
          {place}
        </p>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-ink/80">
          <Ruler className="h-4 w-4 shrink-0 text-sand-dark" strokeWidth={1.75} aria-hidden />
          {formatArea(property.area_value, property.area_unit, lang)}
          {sqft && <span className="text-muted">({sqft})</span>}
        </p>

        <div className="min-h-5 flex-1" aria-hidden />
        <div className="border-t border-line pt-4">
          <div>
            {onRequest ? (
              <p className="font-heading text-base font-semibold text-ink/65">{t.card.priceOnRequest}</p>
            ) : (
              <p className="font-heading text-[1.35rem] font-bold leading-none text-forest-dark tabular-nums">
                {formatRupeesShort(property.price!, lang)}
                {property.is_negotiable && (
                  <span className="ml-2 align-middle font-sans text-xs font-medium text-muted">{t.card.negotiable}</span>
                )}
              </p>
            )}
            {rate && <p className="mt-1.5 text-sm font-medium text-forest-light tabular-nums">{rate}</p>}
          </div>
          <div className="mt-4 flex items-center justify-between gap-2">
            {compare ? (
              <span className="rounded-full border border-line">
                <CompareButton pick={{ code: property.code, title: property.title, thumb: property.cover_thumb }} />
              </span>
            ) : (
              <span />
            )}
            <Link
              href={href}
              className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-forest-dark px-3.5 py-2 font-heading text-[0.8rem] font-semibold text-white transition-colors hover:bg-forest-light"
              aria-label={t.card.viewDetails(property.title)}
            >
              {t.card.details} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      </div>
    </article>
  );
}

export function PropertyGrid({
  properties,
  priorityCount = 0,
  after,
  reveal = false,
  lang = "en",
}: {
  properties: PropertyCardData[];
  priorityCount?: number;
  /** Cards rise in one after another when scrolled to (home page animations). */
  reveal?: boolean;
  /** An extra cell after the cards (e.g. "Looking for something else?"). */
  after?: ReactNode;
  lang?: Lang;
}) {
  return (
    <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-3" data-reveal-stagger={reveal || undefined}>
      {properties.map((property, index) => (
        <PropertyCard
          key={property.id}
          property={property}
          priority={index < priorityCount}
          compare={properties.length > 1}
          lang={lang}
        />
      ))}
      {after}
    </div>
  );
}
