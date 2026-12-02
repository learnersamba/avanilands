import {
  ArrowLeftRight,
  BadgeCheck,
  Clock,
  Building2,
  Compass,
  CornerDownRight,
  Droplets,
  FileText,
  Hash,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  Phone,
  Download,
  Ruler,
  Zap,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, type ReactNode } from "react";

import { MetaViewContent } from "@/components/consent/meta-events";
import { JsonLd } from "@/components/json-ld";
import { PhotoGallery } from "@/components/property/photo-gallery";
import { PropertyMap } from "@/components/property/property-map";
import { UploadedVideo, YouTubeVideo } from "@/components/property/property-video";
import { PropertyGrid } from "@/components/property-card";
import { RecordView } from "@/components/account/record-view";
import { SaveButton } from "@/components/account/save-button";
import { CompareButton } from "@/components/compare/compare-button";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { ContactTabs } from "@/components/site-visit/contact-tabs";
import { SiteVisitForm } from "@/components/site-visit/site-visit-form";
import { TrackedLink } from "@/components/enquiry/tracked-link";
import { buttonClasses, Container, StatusBadge, StatusRibbon } from "@/components/ui";
import {
  getPropertyPage,
  getPublishedSlugs,
  getRelatedProperties,
  getSiteSettings,
} from "@/lib/data";
import { dict, i18n, type Lang } from "@/i18n";
import { pageAlternates } from "@/i18n/seo";
import { typeName } from "@/i18n/terms";
import {
  approvalLabel,
  digits,
  facingLabel,
  formatArea,
  formatBytes,
  formatNumber,
  formatRupees,
  formatRupeesShort,
  formatSqft,
  unitLabel,
  whatsappLink,
  placeLabel,
} from "@/lib/format";
import { env } from "@/lib/env";
import { features } from "@/lib/features";
import { mediaUrl } from "@/lib/media";
import { breadcrumbJsonLd, listingJsonLd } from "@/lib/structured-data";

export async function propertyStaticParams() {
  const slugs = await getPublishedSlugs();
  // Cache Components needs at least one entry, or the build fails while
  // nothing is published yet. The placeholder matches no property ("not found").
  return slugs.length > 0 ? slugs.map((slug) => ({ slug })) : [{ slug: "_none" }];
}

type Params = Promise<{ slug: string }>;

export async function propertyMetadata(params: Params, lang: Lang): Promise<Metadata> {
  const { slug } = await params;
  const page = await getPropertyPage(slug);
  const t = dict(lang);
  if (!page) return { title: t.notFound.metaTitle, robots: { index: false } };
  const p = page.property;
  const title = p.seo_title ?? p.title;
  const price = p.price_type === "total" && p.price != null ? ` · ${formatRupeesShort(p.price, lang)}` : "";
  const place = placeLabel(p.locality, p.city);
  const area = formatArea(p.area_value, p.area_unit, lang);
  // The SEO description and the property description are admin text (English).
  const description =
    lang === "en"
      ? (p.seo_description ??
        `${area} ${p.type_name.toLowerCase()} in ${place}${price}. ${p.description ?? ""}`.trim().slice(0, 160))
      : t.property.metaDescription(area, typeName(p.type_name, lang), place, price).slice(0, 160);
  const image = p.cover_large ? mediaUrl(p.cover_large) : undefined;
  const path = `/land/${p.slug}`;
  return {
    title,
    description,
    alternates: pageAlternates(lang, path),
    openGraph: {
      type: "website",
      title,
      description,
      url: lp(lang, path),
      ...(image && { images: [{ url: image, width: 2000, height: 1500, alt: p.cover_alt }] }),
    },
    twitter: { card: "summary_large_image", title, description, ...(image && { images: [image] }) },
  };
}

/**
 * A property page. Old links, archived and unknown properties are handled
 * before this renders (src/proxy.ts). The enquiry form sends from Phase 8.
 */
export function PropertyPage({ params, lang }: { params: Params; lang: Lang }) {
  return (
    <Suspense fallback={<PropertySkeleton lang={lang} />}>
      <PropertyContent params={params} lang={lang} />
    </Suspense>
  );
}

function lp(lang: Lang, path: string) {
  return i18n(lang).lp(path);
}

async function PropertyContent({ params, lang }: { params: Params; lang: Lang }) {
  const { slug } = await params;
  const { t } = i18n(lang);
  const pp = t.property;
  const link = (path: string) => lp(lang, path);
  const [page, settings] = await Promise.all([getPropertyPage(slug), getSiteSettings()]);
  if (!page) notFound();
  const related = await getRelatedProperties(page.property);
  const p = page.property;
  const place = placeLabel(p.locality, p.city, p.district);
  const whatsappMessage = pp.whatsappMessage(p.code, p.title);
  const url = `${env.siteUrl}${link(`/land/${p.slug}`)}`;

  return (
    <>
      <JsonLd
        data={listingJsonLd({
          ...p,
          url,
          images: page.photos.slice(0, 6).map((photo) => mediaUrl(photo.large)),
        })}
      />
      <JsonLd
        data={breadcrumbJsonLd([
          { name: t.breadcrumb.home, url: `${env.siteUrl}${link("/")}` },
          { name: t.listing.crumb, url: `${env.siteUrl}${link("/land")}` },
          { name: p.city, url: `${env.siteUrl}${link(`/land-for-sale/${p.location_slug}`)}` },
          { name: p.title, url },
        ])}
      />

      <Container className="pt-6">
        <nav aria-label={t.breadcrumb.label} className="text-sm text-muted">
          <ol className="flex flex-wrap items-center gap-2">
            <li><Link href={link("/")} className="hover:text-forest">{t.breadcrumb.home}</Link></li>
            <li aria-hidden>/</li>
            <li><Link href={link("/land")} className="hover:text-forest">{t.listing.crumb}</Link></li>
            <li aria-hidden>/</li>
            <li><Link href={link(`/land-for-sale/${p.location_slug}`)} className="hover:text-forest">{p.city}</Link></li>
            <li aria-hidden>/</li>
            <li className="text-ink">{p.code}</li>
          </ol>
        </nav>
      </Container>

      {p.availability !== "available" && (
        <Container className="pt-4">
          <div
            role="status"
            className={`flex items-center gap-4 rounded-xl px-5 py-4 text-white shadow-md ${
              p.availability === "reserved"
                ? "bg-gradient-to-r from-reserved to-[#d97706] shadow-reserved/20"
                : "bg-gradient-to-r from-sold to-[#e04848] shadow-sold/20"
            }`}
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/20">
              {p.availability === "reserved" ? (
                <Clock className="h-5 w-5" aria-hidden />
              ) : (
                <BadgeCheck className="h-5 w-5" aria-hidden />
              )}
            </span>
            <div>
              <p className="text-lg font-semibold">
                {t.status[p.availability]}
              </p>
              <p className="text-sm text-white/90">
                {p.availability === "reserved" ? pp.reservedBanner : pp.soldBanner}
              </p>
            </div>
          </div>
        </Container>
      )}

      <Container className="relative pt-6">
        <div className="relative">
          <StatusRibbon status={p.availability} lang={lang} />
        <PhotoGallery
          photos={page.photos.map((photo) => ({
            id: photo.id,
            alt: photo.alt,
            thumb: mediaUrl(photo.thumb),
            medium: mediaUrl(photo.medium),
            large: mediaUrl(photo.large),
          }))}
        />
        </div>
      </Container>

      <Container className="grid gap-10 py-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          <header>
            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={p.availability} lang={lang} />
              <span className="text-sm text-muted">{typeName(p.type_name, lang)} · {p.code}</span>
              <span className="ml-auto flex gap-2">
                <CompareButton pick={{ code: p.code, title: p.title, thumb: p.cover_thumb }} variant="page" />
                {features.customerAccounts && <SaveButton propertyId={p.id} code={p.code} variant="page" />}
              </span>
            </div>
            <RecordView propertyId={p.id} />
            <MetaViewContent code={p.code} title={p.title} price={p.price_type === "total" ? p.price : null} />
            <h1 className="mt-3 font-serif text-3xl leading-tight text-ink sm:text-4xl">{p.title}</h1>
            <p className="mt-3 flex items-center gap-2 text-ink/75">
              <MapPin className="h-5 w-5 text-sand-dark" aria-hidden /> {place}
            </p>
            {p.approval_type !== "not_applicable" && (
              <p className="mt-4 flex flex-wrap gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-forest-dark px-3 py-1 text-xs font-semibold text-white">
                  <BadgeCheck className="h-3.5 w-3.5 text-sand" aria-hidden />
                  {approvalLabel(p.approval_type, lang)}
                  {p.approval_number && <span className="font-normal text-white/70">· {p.approval_number}</span>}
                </span>
                {p.rera_number && (
                  <span className="inline-flex items-center rounded-full bg-sand-light px-3 py-1 text-xs font-semibold text-forest-dark">
                    RERA {p.rera_number}
                  </span>
                )}
              </p>
            )}
            <div className="mt-6 flex flex-wrap items-end gap-x-6 gap-y-2">
              <p className="font-heading text-4xl font-bold text-forest-dark tabular-nums">
                {p.price_type === "on_request" || p.price == null ? t.card.priceOnRequest : formatRupees(p.price)}
              </p>
              {p.price != null && p.price_type === "total" && (
                <p className="pb-1 text-muted">({formatRupeesShort(p.price, lang)})</p>
              )}
              {p.price_per_unit != null && p.price_per_unit_unit && (
                <p className="pb-1 font-semibold text-forest-light">
                  {formatRupees(p.price_per_unit)} / {unitLabel(p.price_per_unit_unit, lang)}
                </p>
              )}
              {p.is_negotiable && (
                <span className="mb-1 rounded-full bg-sand-light px-3 py-1 text-xs font-semibold text-forest-dark">
                  {t.card.negotiable}
                </span>
              )}
            </div>
          </header>

          <Section title={pp.overview}>
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3">
              <Fact icon={<Ruler />} label={pp.area} value={formatArea(p.area_value, p.area_unit, lang)} note={p.area_unit === "sq_ft" ? undefined : formatSqft(p.area_sqft, lang) ?? undefined} />
              {(p.length_ft || p.dimensions_text) && (
                <Fact
                  icon={<ArrowLeftRight />}
                  label={pp.dimensions}
                  value={p.length_ft && p.width_ft ? `${formatNumber(p.length_ft)} × ${formatNumber(p.width_ft)} ${pp.ft}` : (p.dimensions_text ?? "")}
                  note={p.length_ft && p.dimensions_text ? p.dimensions_text : undefined}
                />
              )}
              <Fact icon={<Building2 />} label={pp.type} value={typeName(p.type_name, lang)} />
              {p.facing && <Fact icon={<Compass />} label={pp.facing} value={facingLabel(p.facing, lang)} />}
              {p.road_width_ft && <Fact icon={<MapIcon />} label={pp.roadWidth} value={`${formatNumber(p.road_width_ft)} ${pp.ft}`} />}
              {p.is_corner && <Fact icon={<CornerDownRight />} label={pp.plot} value={pp.corner} />}
              {p.water_available != null && (
                <Fact icon={<Droplets />} label={pp.water} value={p.water_available ? pp.yes : pp.no} note={p.water_source ?? undefined} />
              )}
              {p.electricity_available != null && (
                <Fact icon={<Zap />} label={pp.electricity} value={p.electricity_available ? pp.yes : pp.no} />
              )}
              <Fact icon={<BadgeCheck />} label={pp.approval} value={approvalLabel(p.approval_type, lang)} note={p.approval_number ?? undefined} />
              {p.rera_number && <Fact icon={<Hash />} label={pp.rera} value={p.rera_number} />}
            </dl>
          </Section>

          {p.highlights.length > 0 && (
            <Section title={pp.highlights}>
              <ul className="grid gap-3 sm:grid-cols-2">
                {p.highlights.map((highlight) => (
                  <li key={highlight} className="flex items-start gap-3 rounded-xl bg-white p-4 ring-1 ring-line">
                    <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-forest-light" aria-hidden />
                    {highlight}
                  </li>
                ))}
              </ul>
            </Section>
          )}

          {p.description && (
            <Section title={pp.aboutLand}>
              <div className="space-y-4 leading-relaxed text-ink/80">
                {p.description.split(/\n{2,}/).map((paragraph) => (
                  <p key={paragraph.slice(0, 40)}>{paragraph}</p>
                ))}
              </div>
            </Section>
          )}

          {page.videos.length > 0 && (
            <Section title={page.videos.length > 1 ? pp.videos : pp.video}>
              {/* Every video the admin added: one wide, or two side by side. */}
              <div className={page.videos.length > 1 ? "grid gap-4 sm:grid-cols-2" : ""}>
              {page.videos.map((video) =>
                video.kind === "youtube" && video.youtube_id ? (
                  <YouTubeVideo key={video.id} id={video.youtube_id} title={video.title ?? pp.videoOf(p.title)} />
                ) : (
                  <UploadedVideo
                    key={video.id}
                    src={mediaUrl(video.storage_path!)}
                    poster={p.cover_large ? mediaUrl(p.cover_large) : undefined}
                    title={video.title ?? pp.videoOf(p.title)}
                  />
                ),
              )}
              </div>
            </Section>
          )}

          {page.amenities.length > 0 && (
            <Section title={pp.amenities}>
              <ul className="flex flex-wrap gap-2">
                {page.amenities.map((amenity) => (
                  <li key={amenity} className="rounded-full bg-white px-4 py-2 text-sm ring-1 ring-line">{amenity}</li>
                ))}
              </ul>
            </Section>
          )}

          <Section title={pp.location}>
            {p.latitude != null && p.longitude != null ? (
              <>
                <PropertyMap lat={p.latitude} lng={p.longitude} exact={p.show_exact_location} label={place} />
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
                  <p className="text-muted">
                    {p.show_exact_location
                      ? place
                      : pp.approxArea}
                  </p>
                  {p.show_exact_location && (
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${p.latitude},${p.longitude}`}
                      target="_blank"
                      rel="noopener"
                      className="inline-flex items-center gap-1.5 font-semibold text-forest hover:underline"
                    >
                      <MapPin className="h-4 w-4" aria-hidden /> {pp.directions}
                    </a>
                  )}
                </div>
              </>
            ) : (
              <div className="bg-contours flex aspect-[16/9] flex-col items-center justify-center rounded-xl bg-forest px-6 text-center text-white">
                <MapPin className="h-10 w-10 text-sand" aria-hidden />
                <p className="mt-3 font-serif text-xl">{place}</p>
                <p className="mt-1 text-sm text-white/70">{pp.noMap}</p>
              </div>
            )}
            {page.nearby.length > 0 && (
              <ul className="mt-6 divide-y divide-line rounded-xl bg-white ring-1 ring-line">
                {page.nearby.map((place) => (
                  <li key={place.id} className="flex items-center justify-between px-5 py-3 text-sm">
                    <span>{place.name}</span>
                    {place.distance_km != null && <span className="text-muted">{formatNumber(place.distance_km)} {pp.km}</span>}
                  </li>
                ))}
              </ul>
            )}
          </Section>

          <Section title={pp.documents}>
            <div className="rounded-xl bg-white p-5 ring-1 ring-line">
              <p className="font-medium">{approvalLabel(p.approval_type, lang)}
                {p.approval_number && <span className="text-muted"> · {p.approval_number}</span>}
              </p>
              {p.legal_notes && <p className="mt-2 text-ink/75">{p.legal_notes}</p>}
              {page.documents.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {page.documents.map((document) => (
                    <li key={document.id}>
                      <a
                        href={`/api/documents/${document.id}`}
                        rel="nofollow"
                        className="inline-flex items-center gap-3 py-1 text-sm font-medium text-forest hover:underline"
                      >
                        <FileText className="h-5 w-5 text-sand-dark" aria-hidden />
                        {document.title}
                        <span className="font-normal text-muted">
                          ({document.mime_type === "application/pdf" ? "PDF" : pp.image}, {formatBytes(document.size_bytes)})
                        </span>
                        <Download className="h-4 w-4" aria-hidden />
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-4 text-sm text-muted">{pp.docsNote}</p>
            </div>
          </Section>
        </div>

        <aside id="enquire" className="scroll-mt-24 lg:sticky lg:top-24 lg:self-start" aria-label={pp.contactLabel}>
          <span id="visit" className="block scroll-mt-24" aria-hidden />
          <div
            className={`rounded-xl bg-white p-6 shadow-sm ring-1 ring-line ${
              p.availability === "sold"
                ? "border-t-4 border-sold"
                : p.availability === "reserved"
                  ? "border-t-4 border-reserved"
                  : "border-t-4 border-sand"
            }`}
          >
            <h2 className="font-serif text-2xl text-forest-dark">{pp.interested}</h2>
            {p.availability === "sold" ? (
              <p className="mt-2 text-sm text-ink/80">{pp.soldAside}</p>
            ) : (
              <>
                <p className="mt-1 text-sm text-muted">
                  {p.availability === "reserved" ? pp.reservedAside(p.code) : pp.askAbout(p.code)}
                </p>
                <div className="mt-5">
                  <ContactTabs
                    enquire={
                      <EnquiryForm
                        idPrefix="property"
                        source="property_page"
                        propertyId={p.id}
                        propertyCode={p.code}
                        defaultMessage={pp.defaultMessage(p.code)}
                        whatsappHref={settings.whatsapp ? whatsappLink(settings.whatsapp, whatsappMessage) : null}
                      />
                    }
                    visit={
                      <SiteVisitForm
                        idPrefix="visit"
                        propertyId={p.id}
                        propertyCode={p.code}
                        settings={settings}
                        whatsappHref={settings.whatsapp ? whatsappLink(settings.whatsapp, whatsappMessage) : null}
                      />
                    }
                  />
                </div>
                {features.bookings && p.availability === "available" && (
                  <Link
                    href={`/book/${p.code}`}
                    className="mt-5 block rounded-xl border border-sand bg-sand-light/60 px-4 py-3 text-sm hover:border-forest"
                  >
                    <span className="font-semibold text-forest">Decided? Request to book {p.code} →</span>
                    <span className="block text-ink/70">No payment now — our team calls you first.</span>
                  </Link>
                )}
              </>
            )}
            <div className="mt-5 grid grid-cols-2 gap-3">
              {settings.phone && (
                <TrackedLink channel="call" propertyId={p.id} href={`tel:+${digits(settings.phone)}`} className={buttonClasses("outline")}>
                  <Phone className="h-4 w-4" aria-hidden /> {pp.call}
                </TrackedLink>
              )}
              {settings.whatsapp && (
                <TrackedLink
                  channel="whatsapp"
                  propertyId={p.id}
                  href={whatsappLink(settings.whatsapp, whatsappMessage)}
                  target="_blank"
                  rel="noopener"
                  className={buttonClasses("gold")}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
                </TrackedLink>
              )}
            </div>
          </div>
        </aside>
      </Container>

      {related.length > 0 && (
        <section className="border-t border-line bg-white py-10 sm:py-14" aria-labelledby="related-title">
          <Container>
            <h2 id="related-title" className="font-serif text-3xl text-forest">{pp.similar}</h2>
            <div className="mt-8">
              <PropertyGrid properties={related} lang={lang} />
            </div>
          </Container>
        </section>
      )}

      {/* Phone: call / WhatsApp / enquire always in reach. */}
      <div id="property-action-bar" className={`fixed inset-x-0 bottom-0 z-30 grid ${p.availability === "sold" ? "grid-cols-3" : "grid-cols-4"} gap-2 border-t border-line bg-white p-3 lg:hidden`}>
        {settings.phone && (
          <TrackedLink channel="call" propertyId={p.id} href={`tel:+${digits(settings.phone)}`} className={buttonClasses("outline", "px-2")}>
            <Phone className="h-4 w-4" aria-hidden /> {pp.call}
          </TrackedLink>
        )}
        {settings.whatsapp && (
          <TrackedLink
            channel="whatsapp"
            propertyId={p.id}
            href={whatsappLink(settings.whatsapp, whatsappMessage)}
            target="_blank"
            rel="noopener"
            className={buttonClasses("gold", "px-2")}
          >
            <MessageCircle className="h-4 w-4" aria-hidden /> WhatsApp
          </TrackedLink>
        )}
        <a href="#enquire" className={buttonClasses("outline", "px-2")}>
          {pp.enquire}
        </a>
        {p.availability !== "sold" && (
          <a href="#visit" className={buttonClasses("primary", "px-2")}>
            {pp.visit}
          </a>
        )}
      </div>
      <div className="h-20 lg:hidden" aria-hidden />
    </>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="mb-5 font-serif text-2xl text-forest">{title}</h2>
      {children}
    </section>
  );
}

function Fact({ icon, label, value, note }: { icon: ReactNode; label: string; value: string; note?: string }) {
  return (
    <div className="rounded-xl bg-white p-4 ring-1 ring-line">
      <dt className="flex items-center gap-2 text-sm text-muted [&_svg]:h-4 [&_svg]:w-4 [&_svg]:text-sand-dark">
        {icon} {label}
      </dt>
      <dd className="mt-1.5 font-medium text-ink">{value}</dd>
      {note && <dd className="text-xs text-muted">{note}</dd>}
    </div>
  );
}

/** Same shape as the page, so nothing jumps when the content arrives. */
function PropertySkeleton({ lang }: { lang: Lang }) {
  return (
    <div aria-busy="true" aria-label={dict(lang).property.loading}>
      <Container className="pt-6">
        <div className="h-5 w-64 animate-pulse rounded bg-line" />
      </Container>
      <Container className="pt-6">
        <div className="aspect-[4/3] w-full animate-pulse rounded-xl bg-line lg:aspect-[21/9]" />
      </Container>
      <Container className="grid gap-10 py-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="h-10 w-3/4 animate-pulse rounded bg-line" />
          <div className="h-6 w-1/2 animate-pulse rounded bg-line" />
          <div className="h-12 w-1/3 animate-pulse rounded bg-line" />
          <div className="h-[1400px] animate-pulse rounded-xl bg-white ring-1 ring-line" />
        </div>
        <div className="hidden h-[520px] animate-pulse rounded-xl bg-white ring-1 ring-line lg:block" />
      </Container>
    </div>
  );
}
