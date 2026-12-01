import { ArrowRight, Building2, Check, House, LandPlot, Sprout, Star, TrendingUp } from "lucide-react";
import Link from "next/link";

import { ContactBand } from "@/components/contact-band";
import { FaqList } from "@/components/faq-list";
import { HeroSearch } from "@/components/hero-search";
import { contentIcons } from "@/components/icons";
import { LocationCard } from "@/components/location-card";
import { PropertyGrid } from "@/components/property-card";
import { ButtonLink, Container, SectionHeading, headingGap, sectionY } from "@/components/ui";
import type { Banner, Faq, SiteContent, Testimonial } from "@/lib/content";
import type {
  LocationSummary,
  PropertyCardData,
  PropertyType,
} from "@/lib/data";
import { i18n, type Lang } from "@/i18n";
import { typeName } from "@/i18n/terms";
import { storageUrl } from "@/lib/media";

/** An icon for each property type, matched on its slug. */
function typeIcon(slug: string) {
  if (/farm|agri/.test(slug)) return Sprout;
  if (/resid|villa|house/.test(slug)) return House;
  if (/commer|office|shop/.test(slug)) return Building2;
  if (/invest/.test(slug)) return TrendingUp;
  return LandPlot;
}

export type HomeData = {
  content: SiteContent;
  faqs: Faq[];
  testimonials: Testimonial[];
  banners: Banner[];
  featured: PropertyCardData[];
  recent: PropertyCardData[];
  locations: LocationSummary[];
  types: PropertyType[];
  lang?: Lang;
};

/**
 * The home page, from content (published on the website, drafts in preview).
 * Ordered by what a buyer needs first: search and land for sale, then reasons
 * to trust us, places, how buying works, buyers' words and questions.
 */
export function HomeView({
  content,
  faqs,
  testimonials,
  banners,
  featured,
  recent,
  locations,
  types,
  lang = "en",
}: HomeData) {
  const { t, lp } = i18n(lang);
  const h = t.home;
  const {
    hero,
    trustPoints,
    whyUs: whyChooseUs,
    verification: verificationChecks,
    steps: buyingSteps,
  } = content;
  const homeFaqs = faqs.filter((faq) => faq.show_on_home).slice(0, 4);
  const popular = locations.filter((location) => location.is_popular);
  // One "Land for sale" list: featured first, then the newest, no repeats.
  const featuredIds = new Set(featured.map((property) => property.id));
  const listings = [...featured, ...recent.filter((property) => !featuredIds.has(property.id))].slice(0, 6);

  return (
    <>
      {/* Hero: a full-width photo (Admin → Content → Hero image), headline and search.
          Kept short so the first listings show on the first screen. */}
      <section className="relative isolate overflow-hidden bg-forest-dark text-white">
        {hero.image_path ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={storageUrl("site-assets", hero.image_path)}
            alt=""
            fetchPriority="high"
            className="absolute inset-0 -z-10 h-full w-full object-cover"
          />
        ) : (
          <div className="bg-contours absolute inset-0 -z-10" aria-hidden />
        )}
        {/* Darkens the left side so the headline stays readable on any photo. */}
        <div
          className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(11,59,46,0.92)_0%,rgba(11,59,46,0.72)_45%,rgba(11,59,46,0.15)_100%)]"
          aria-hidden
        />
        <Container className={`pt-10 sm:pt-14 lg:pt-16 ${types.length > 0 ? "pb-24 sm:pb-28" : "pb-12 sm:pb-16"}`}>
          {hero.eyebrow && (
            <p className="font-heading text-xs font-semibold uppercase tracking-[0.18em] text-sand">{hero.eyebrow}</p>
          )}
          <h1 className="mt-3 max-w-2xl font-serif text-[2.2rem] leading-[1.08] sm:text-5xl lg:text-[3.5rem]">
            {hero.title}
          </h1>
          <p className="mt-4 max-w-lg text-base leading-relaxed text-white/85 sm:text-lg">{hero.subtitle}</p>
          <div className="mt-7 max-w-4xl">
            <HeroSearch locations={locations} types={types} lang={lang} />
          </div>
        </Container>
      </section>

      {/* Property types, overlapping the hero like the mockup. */}
      {types.length > 0 && (
        <section aria-label={h.browseByType} className="relative z-10 -mt-16">
          <Container>
            <ul className="grid grid-cols-2 overflow-hidden rounded-xl border border-line bg-white shadow-[0_20px_40px_-28px_rgba(11,59,46,0.5)] sm:grid-cols-4 sm:divide-x sm:divide-line">
              {types.slice(0, 4).map((type) => {
                const Icon = typeIcon(type.slug);
                return (
                  <li key={type.id}>
                    <Link
                      href={lp(`/land?type=${type.seo_slug}`)}
                      className="group flex flex-col items-center gap-2 px-4 py-4 text-center transition-colors hover:bg-paper sm:py-5"
                    >
                      <Icon className="h-7 w-7 text-forest-light transition-colors group-hover:text-forest-dark" strokeWidth={1.5} aria-hidden />
                      <span className="font-heading text-sm font-semibold text-forest-dark">{typeName(type.name, lang)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </Container>
        </section>
      )}

      {/* Land for sale: featured and newest together, straight after the search. */}
      {listings.length > 0 && (
        <section className="pb-12 pt-10 sm:pb-16 sm:pt-12" aria-labelledby="listings-title">
          <Container>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div id="listings-title">
                <SectionHeading title={h.landForSale} />
              </div>
              <Link
                href={lp("/land")}
                className="inline-flex items-center gap-1.5 font-heading text-sm font-semibold text-forest-dark transition-[gap] hover:gap-2.5"
              >
                {h.viewAll} <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="mt-6 sm:mt-8">
              <PropertyGrid properties={listings} lang={lang} />
            </div>
          </Container>
        </section>
      )}

      {/* Banners (promotional sections, scheduled in the admin panel) */}
      {banners.length > 0 && (
        <section aria-label={h.news} className="pb-12 sm:pb-16">
          <Container className="grid gap-4 md:grid-cols-2">
            {banners.map((banner) => (
              <div
                key={banner.id}
                className="flex overflow-hidden rounded-lg bg-sand-light/60 ring-1 ring-sand/40 md:last:odd:col-span-2"
              >
                {banner.image_path && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={storageUrl("site-assets", banner.image_path)}
                    alt=""
                    loading="lazy"
                    className="hidden w-40 shrink-0 object-cover sm:block"
                  />
                )}
                <div className="p-5">
                  <p className="font-serif text-xl text-forest">
                    {banner.title}
                  </p>
                  {banner.text && (
                    <p className="mt-1 text-sm text-ink/80">{banner.text}</p>
                  )}
                  {banner.link_url && (
                    <Link
                      href={banner.link_url}
                      {...(banner.link_url.startsWith("https://") && {
                        target: "_blank",
                        rel: "noopener",
                      })}
                      className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-forest hover:underline"
                    >
                      {banner.link_label || h.findOutMore}{" "}
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </Container>
        </section>
      )}

      {/* Trust strip */}
      <section aria-label={h.trust} className="border-y border-line bg-white">
        <Container className="grid grid-cols-2 gap-y-6 py-8 lg:grid-cols-4 lg:divide-x lg:divide-line">
          {trustPoints.map((point) => {
            const Icon = contentIcons[point.icon] ?? contentIcons.badge;
            return (
              <div key={point.title} className="flex items-start gap-3 pr-4 lg:px-6 lg:first:pl-0">
                <Icon className="mt-1 h-5 w-5 shrink-0 text-sand-dark" strokeWidth={1.5} aria-hidden />
                <div>
                  <p className="font-medium text-ink">{point.title}</p>
                  <p className="text-sm leading-snug text-muted">{point.text}</p>
                </div>
              </div>
            );
          })}
        </Container>
      </section>

      {/* Popular locations */}
      {popular.length > 0 && (
        <section className={sectionY} aria-labelledby="locations-title">
          <Container>
            <div id="locations-title">
              <SectionHeading
                title={h.whereTitle}
                subtitle={h.whereSubtitle}
              />
            </div>
            <div className={`${headingGap} grid gap-6 sm:grid-cols-2 lg:grid-cols-3`}>
              {popular.map((location) => (
                <LocationCard
                  key={location.id}
                  location={location}
                  href={lp(`/land-for-sale/${location.slug}`)}
                  lang={lang}
                />
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Why it's safe and the checks behind it, in one section. */}
      <section className={`bg-contours bg-forest-dark text-white ${sectionY}`} aria-labelledby="safe-title">
        <Container className="grid items-start gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
          <div>
            <div id="safe-title">
              <SectionHeading
                dark
                title={h.safeTitle}
                subtitle={h.safeSubtitle}
              />
            </div>
            <dl className="mt-6 grid gap-x-10 sm:grid-cols-2">
              {whyChooseUs.map((item) => {
                const Icon = contentIcons[item.icon] ?? contentIcons.badge;
                return (
                  <div key={item.title} className="border-t border-white/15 py-5">
                    <dt className="flex items-center gap-3 font-serif text-[1.25rem] text-white">
                      <Icon className="h-5 w-5 shrink-0 text-sand" strokeWidth={1.5} aria-hidden />
                      {item.title}
                    </dt>
                    <dd className="mt-1.5 leading-relaxed text-white/70">{item.text}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
          <div className="rounded-lg bg-paper p-6 text-ink shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] sm:p-8">
            <div className="flex items-baseline justify-between gap-4 border-b border-ink/15 pb-4">
              <p className="font-serif text-xl text-forest-dark">{h.checklist}</p>
              <p className="text-sm text-muted">{h.checklistNote}</p>
            </div>
            <ul className="divide-y divide-dashed divide-ink/15">
              {verificationChecks.map((check) => (
                <li key={check} className="flex gap-4 py-3">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[3px] border border-forest bg-forest text-white">
                    <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden />
                  </span>
                  <span className="leading-snug">{check}</span>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* How buying works: a real sequence, so the steps are numbered. */}
      <section className={sectionY} aria-labelledby="steps-title">
        <Container>
          <div id="steps-title">
            <SectionHeading title={h.stepsTitle} />
          </div>
          <ol className={`${headingGap} grid gap-8 md:grid-cols-5 md:gap-6`}>
            {buyingSteps.map((step, index) => (
              <li key={step.title} className="relative flex gap-5 md:block">
                {/* The line to the next step (down on phones, across on wider screens). */}
                {index < buyingSteps.length - 1 && (
                  <span
                    className="absolute left-5 top-10 h-full w-px bg-line md:left-10 md:top-5 md:h-px md:w-[calc(100%-1rem)]"
                    aria-hidden
                  />
                )}
                <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-sand bg-paper font-serif text-lg text-sand-dark tabular-nums">
                  {index + 1}
                </span>
                <div className="md:mt-5">
                  <h3 className="font-medium text-ink">{step.title}</h3>
                  <p className="mt-1.5 text-[0.95rem] leading-relaxed text-muted">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      {/* Testimonials: only real customers who agreed to be shown (admin panel). */}
      {testimonials.length > 0 && (
        <section className={`bg-white ${sectionY}`} aria-labelledby="testimonials-title">
          <Container>
            <div id="testimonials-title">
              <SectionHeading title={h.reviewsTitle} />
            </div>
            <div className={`${headingGap} grid gap-6 md:grid-cols-2 lg:grid-cols-3`}>
              {testimonials.map((t) => (
                <figure
                  key={t.id}
                  className="flex flex-col border-t border-sand pt-6"
                >
                  {t.rating != null && (
                    <p
                      className="mt-3 flex gap-0.5"
                      aria-label={h.rating(t.rating)}
                    >
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          className={`h-4 w-4 ${i < t.rating! ? "fill-sand text-sand" : "text-line"}`}
                          aria-hidden
                        />
                      ))}
                    </p>
                  )}
                  <blockquote className="mt-3 flex-1 font-serif text-xl leading-normal text-ink">
                    “{t.quote}”
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3">
                    {t.photo_path && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={storageUrl("site-assets", t.photo_path)}
                        alt=""
                        loading="lazy"
                        width={44}
                        height={44}
                        className="h-11 w-11 rounded-full object-cover"
                      />
                    )}
                    <span>
                      <span className="block font-semibold text-ink">
                        {t.name}
                      </span>
                      {t.place && (
                        <span className="block text-sm text-muted">
                          {t.place}
                        </span>
                      )}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* FAQ: the four most useful questions, the rest on /faq. */}
      {homeFaqs.length > 0 && (
        <section className={testimonials.length > 0 ? sectionY : `bg-white ${sectionY}`} aria-labelledby="faq-title">
          <Container className="grid gap-8 lg:grid-cols-[1fr_1.5fr] lg:gap-10">
            <div id="faq-title">
              <SectionHeading title={h.faqTitle} />
              <ButtonLink href={lp("/faq")} variant="outline" className="mt-6">
                {h.allFaqs} <ArrowRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
            </div>
            <FaqList
              items={homeFaqs.map((faq) => ({ q: faq.question, a: faq.answer }))}
            />
          </Container>
        </section>
      )}

      <ContactBand lang={lang} />
    </>
  );
}
