import { CalendarDays, Mail } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { type ReactNode, Suspense } from "react";

import {
  DifferencesToggle,
  RemoveFromComparison,
  ShareComparison,
  YourPicks,
} from "@/components/compare/compare-controls";
import { PageHero } from "@/components/page-hero";
import { ButtonLink, Container, StatusBadge } from "@/components/ui";
import {
  allSame,
  bestIndexes,
  compareHref,
  distanceKm,
  formatDistance,
  maxCompare,
  parseCodes,
  pricePerSqft,
} from "@/lib/compare";
import { type ComparedProperty, getComparison } from "@/lib/data";
import { env } from "@/lib/env";
import { dict, i18n, type Lang } from "@/i18n";
import { pageAlternates } from "@/i18n/seo";
import { typeName } from "@/i18n/terms";
import {
  approvalLabel,
  facingLabel,
  formatArea,
  formatNumber,
  formatRupees,
  formatRupeesShort,
  formatSqft,
} from "@/lib/format";
import { mediaUrl } from "@/lib/media";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export function compareMetadata(lang: Lang): Metadata {
  const t = dict(lang).compare;
  return {
    title: t.title,
    description: t.metaDescription,
    alternates: pageAlternates(lang, "/compare"),
    // Any mix of codes makes a page: never indexed, but links in it are followed.
    robots: { index: false, follow: true },
  };
}

export function ComparePage({ searchParams, lang }: { searchParams: SearchParams; lang: Lang }) {
  const { t, lp } = i18n(lang);
  return (
    <>
      <PageHero
        title={t.compare.title}
        subtitle={t.compare.subtitle(maxCompare)}
        crumbs={[{ href: lp("/compare"), label: t.compare.button }]}
        lang={lang}
      />
      <Container className="py-10">
        <Suspense fallback={<p className="text-muted">{t.compare.loading}</p>}>
          <Comparison searchParams={searchParams} lang={lang} />
        </Suspense>
      </Container>
    </>
  );
}

type Row = {
  label: string;
  cells: ReactNode[];
  /** Plain text of each cell, to spot rows where everything is the same. */
  text: string[];
  best?: Set<number>;
  bestNote?: string;
};

async function Comparison({ searchParams, lang }: { searchParams: SearchParams; lang: Lang }) {
  const { t, lp } = i18n(lang);
  const c = t.compare;
  const codes = parseCodes((await searchParams).codes);
  const { items, missing } = await getComparison(codes);
  const shownCodes = items.map((p) => p.code);

  const missingNote = missing.length > 0 && (
    <p className="mb-6 rounded-xl bg-sand-light px-4 py-3 text-sm text-ink">
      {c.missing(missing.join(", "), missing.length)}
    </p>
  );

  if (items.length < 2) {
    return (
      <div className="max-w-2xl">
        {missingNote}
        <h2 className="font-serif text-2xl text-forest">
          {items.length === 1 ? c.addOneMoreWith(items[0].code) : c.pick}
        </h2>
        <p className="mt-2 text-ink/75">
          {c.howBefore} <strong>{c.button}</strong> {c.howMiddle} <strong>{c.compareNow}</strong> {c.howAfter}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <YourPicks />
          <ButtonLink href={lp("/land")} variant="outline">
            {c.browse}
          </ButtonLink>
        </div>
      </div>
    );
  }

  const rows = buildRows(items, lang);
  const url = `${env.siteUrl}${lp(compareHref(shownCodes))}`;
  return (
    <div>
      {missingNote}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-ink/75">
          {c.comparingCodes(items.map((p) => p.code).join(", "))}{" "}
          {items.length < maxCompare && (
            <Link href={lp("/land")} className="font-semibold text-forest underline">
              {c.addAnother}
            </Link>
          )}
        </p>
        <ShareComparison url={url} />
      </div>

      <DifferencesToggle>
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-line">
          <table
            className="w-full table-fixed border-collapse text-sm"
            // Phones scroll sideways: a narrow label column + ~180 px per property.
            style={{ minWidth: `${96 + items.length * 180}px` }}
          >
            <caption className="sr-only">{c.caption}</caption>
            <thead>
              <tr>
                <th
                  scope="col"
                  className="sticky left-0 z-10 w-24 bg-white sm:w-36 p-4 text-left align-bottom text-sm text-muted"
                >
                  <span className="sr-only">{c.detail}</span>
                </th>
                {items.map((p) => (
                  <th
                    key={p.id}
                    scope="col"
                    className="border-l border-line p-3 text-left align-top font-normal sm:p-4"
                  >
                    <Link href={lp(`/land/${p.slug}`)} className="group block">
                      <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-line">
                        {p.cover_thumb && p.cover_medium ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={mediaUrl(p.cover_medium)}
                            srcSet={`${mediaUrl(p.cover_thumb)} 400w, ${mediaUrl(p.cover_medium)} 1200w`}
                            sizes="300px"
                            alt={p.cover_alt}
                            width={400}
                            height={300}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center bg-forest text-sand-light">
                            {c.noPhoto}
                          </div>
                        )}
                        <span className="absolute right-2 top-2">
                          <StatusBadge status={p.availability} lang={lang} />
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-muted">
                        {typeName(p.type_name, lang)}, {p.code}
                      </p>
                      <p className="mt-1 font-serif text-lg leading-snug text-ink group-hover:text-forest">
                        {p.title}
                      </p>
                    </Link>
                    <div className="mt-2">
                      <RemoveFromComparison code={p.code} codes={shownCodes} />
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.label}
                  data-same={allSame(row.text)}
                  className="border-t border-line data-[same=true]:group-data-[diff-only=true]/compare:hidden"
                >
                  <th
                    scope="row"
                    className="sticky left-0 z-10 bg-white p-3 text-left sm:p-4 align-top font-medium text-ink/70"
                  >
                    {row.label}
                  </th>
                  {row.cells.map((cell, index) => (
                    <td
                      key={index}
                      className={`border-l border-line p-3 align-top sm:p-4 ${row.best?.has(index) ? "bg-available/5" : ""}`}
                    >
                      {cell}
                      {row.best?.has(index) && (
                        <span className="mt-1 block text-xs font-semibold text-available">
                          ✓ {row.bestNote}
                        </span>
                      )}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-t border-line">
                <th
                  scope="row"
                  className="sticky left-0 z-10 bg-white p-3 text-left sm:p-4 font-medium text-ink/70"
                >
                  {c.nextStep}
                </th>
                {items.map((p) => (
                  <td key={p.id} className="border-l border-line p-4">
                    {p.availability === "sold" ? (
                      <StatusBadge status="sold" lang={lang} />
                    ) : (
                      <div className="flex flex-col gap-2">
                        <Link
                          href={lp(`/land/${p.slug}#visit`)}
                          className="inline-flex items-center gap-2 font-semibold text-forest hover:underline"
                        >
                          <CalendarDays className="h-4 w-4" aria-hidden /> {t.forms.tabVisit}
                        </Link>
                        <Link
                          href={lp(`/land/${p.slug}#enquire`)}
                          className="inline-flex items-center gap-2 text-forest hover:underline"
                        >
                          <Mail className="h-4 w-4" aria-hidden /> {t.forms.tabAsk}
                        </Link>
                      </div>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </DifferencesToggle>
      <p className="mt-4 text-xs text-muted">
        {c.footnote}
      </p>
    </div>
  );
}

function buildRows(items: ComparedProperty[], lang: Lang): Row[] {
  const t = dict(lang);
  const c = t.compare;
  const yesNo = (value: boolean | null) => (value == null ? c.notStated : value ? c.yes : c.no);
  const perSqft = items.map(pricePerSqft);
  const prices = items.map((p) => (p.price_type === "total" ? p.price : null));
  const rows: Row[] = [
    {
      label: c.price,
      cells: items.map((p, i) =>
        prices[i] == null ? (
          t.card.priceOnRequest
        ) : (
          <span key={i}>
            <strong className="font-serif text-lg text-forest">
              {formatRupeesShort(prices[i]!, lang)}
            </strong>
            <span className="block text-xs text-muted">
              {formatRupees(prices[i]!)}
              {p.is_negotiable ? ` · ${t.card.negotiable}` : ""}
            </span>
          </span>
        ),
      ),
      text: items.map((p, i) => `${prices[i] ?? "request"}${p.is_negotiable}`),
      best: bestIndexes(prices, "min"),
      bestNote: c.lowestPrice,
    },
    {
      label: c.perSqft,
      cells: perSqft.map((v) => (v == null ? "—" : `₹${formatNumber(Math.round(v))} / ${t.units.sq_ft.one}`)),
      text: perSqft.map((v) => String(v == null ? "" : Math.round(v))),
      best: bestIndexes(
        perSqft.map((v) => (v == null ? null : Math.round(v))),
        "min",
      ),
      bestNote: c.bestValue,
    },
    {
      label: c.area,
      cells: items.map((p) => (
        <span key={p.id}>
          {formatArea(p.area_value, p.area_unit, lang)}
          {p.area_unit !== "sq_ft" && formatSqft(p.area_sqft, lang) && (
            <span className="block text-xs text-muted">{formatSqft(p.area_sqft, lang)}</span>
          )}
        </span>
      )),
      text: items.map((p) => String(p.area_sqft ?? "")),
      best: bestIndexes(
        items.map((p) => p.area_sqft),
        "max",
      ),
      bestNote: c.largest,
    },
    {
      label: c.size,
      cells: items.map(
        (p) =>
          p.dimensions_text ??
          (p.length_ft && p.width_ft
            ? `${formatNumber(p.length_ft)} × ${formatNumber(p.width_ft)} ${t.property.ft}`
            : "—"),
      ),
      text: items.map(
        (p) => p.dimensions_text ?? `${p.length_ft}x${p.width_ft}`,
      ),
    },
    {
      label: c.type,
      cells: items.map((p) => typeName(p.type_name, lang)),
      text: items.map((p) => p.type_name),
    },
    {
      label: c.place,
      cells: items.map((p) =>
        [p.locality, p.city, p.district !== p.city ? p.district : null]
          .filter(Boolean)
          .join(", "),
      ),
      text: items.map((p) => `${p.locality}${p.city}`),
    },
    {
      label: c.road,
      cells: items.map((p) => (p.road_width_ft == null ? "—" : c.roadValue(formatNumber(p.road_width_ft)))),
      text: items.map((p) => String(p.road_width_ft ?? "")),
      best: bestIndexes(
        items.map((p) => p.road_width_ft),
        "max",
      ),
      bestNote: c.widestRoad,
    },
    {
      label: c.facing,
      cells: items.map((p) => (p.facing ? facingLabel(p.facing, lang) : "—")),
      text: items.map((p) => p.facing ?? ""),
    },
    {
      label: c.corner,
      cells: items.map((p) => (p.is_corner ? c.yes : c.no)),
      text: items.map((p) => String(p.is_corner)),
    },
    {
      label: c.water,
      cells: items.map((p) =>
        p.water_available && p.water_source ? `${c.yes} — ${p.water_source}` : yesNo(p.water_available),
      ),
      text: items.map((p) => `${p.water_available}${p.water_source}`),
    },
    {
      label: c.electricity,
      cells: items.map((p) => yesNo(p.electricity_available)),
      text: items.map((p) => String(p.electricity_available)),
    },
    {
      label: c.approval,
      cells: items.map((p) => (
        <span key={p.id}>
          {approvalLabel(p.approval_type, lang)}
          {p.approval_number && (
            <span className="block text-xs text-muted">
              {c.number} {p.approval_number}
            </span>
          )}
          {p.rera_number && (
            <span className="block text-xs text-muted">
              RERA {p.rera_number}
            </span>
          )}
        </span>
      )),
      text: items.map(
        (p) => `${p.approval_type}${p.approval_number}${p.rera_number}`,
      ),
    },
    {
      label: c.availability,
      cells: items.map((p) => t.status[p.availability]),
      text: items.map((p) => p.availability),
    },
    {
      label: c.amenities,
      cells: items.map((p) =>
        p.amenities.length ? (
          <ul key={p.id} className="space-y-0.5">
            {p.amenities.map((name) => (
              <li key={name}>{name}</li>
            ))}
          </ul>
        ) : (
          "—"
        ),
      ),
      text: items.map((p) => p.amenities.join("|")),
    },
    {
      label: c.highlights,
      cells: items.map((p) =>
        p.highlights.length ? (
          <ul key={p.id} className="list-disc space-y-0.5 pl-4">
            {p.highlights.map((text) => (
              <li key={text}>{text}</li>
            ))}
          </ul>
        ) : (
          "—"
        ),
      ),
      text: items.map((p) => p.highlights.join("|")),
    },
  ];

  const distances = items.map((p) =>
    items
      .filter((other) => other.id !== p.id)
      .map((other) => ({ code: other.code, km: distanceKm(p, other) }))
      .filter((d): d is { code: string; km: number } => d.km != null),
  );
  if (distances.some((list) => list.length > 0)) {
    rows.push({
      label: c.distanceApart,
      cells: distances.map((list, i) =>
        list.length ? (
          <ul key={i} className="space-y-0.5">
            {list.map((d) => (
              <li key={d.code}>
                {c.distanceFrom(formatDistance(d.km, lang), d.code)}
              </li>
            ))}
          </ul>
        ) : (
          "—"
        ),
      ),
      // Never hidden as "the same": each column lists the others.
      text: distances.map((_, i) => String(i)),
    });
  }
  return rows;
}
