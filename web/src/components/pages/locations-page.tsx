import type { Metadata } from "next";

import { ContactBand } from "@/components/contact-band";
import { LocationCard } from "@/components/location-card";
import { PageHero } from "@/components/page-hero";
import { Container } from "@/components/ui";
import { dict, i18n, type Lang } from "@/i18n";
import { pageAlternates } from "@/i18n/seo";
import { getLocations } from "@/lib/data";

export function locationsMetadata(lang: Lang): Metadata {
  const t = dict(lang).locations;
  return { title: t.metaTitle, description: t.metaDescription, alternates: pageAlternates(lang, "/locations") };
}

export async function LocationsPage({ lang }: { lang: Lang }) {
  const locations = await getLocations();
  const { t, lp } = i18n(lang);
  return (
    <>
      <PageHero
        title={t.locations.title}
        subtitle={t.locations.subtitle}
        crumbs={[{ href: lp("/locations"), label: t.locations.metaTitle }]}
        lang={lang}
      />
      <Container className="space-y-6 py-10 sm:py-14">
        {locations.map((location) => (
          <section
            key={location.id}
            id={location.slug}
            className="grid scroll-mt-24 items-center gap-6 rounded-xl bg-white p-4 ring-1 ring-line sm:grid-cols-[320px_1fr] sm:p-5"
          >
            <LocationCard location={location} href={lp(`/land-for-sale/${location.slug}`)} lang={lang} />
            <div className="px-1 pb-2">
              <h2 className="font-serif text-2xl text-forest">{location.city}</h2>
              <p className="text-sm text-muted">
                {t.locations.district(location.district, location.state)}
              </p>
              {location.description && <p className="mt-3 text-ink/80">{location.description}</p>}
            </div>
          </section>
        ))}
      </Container>
      <ContactBand lang={lang} />
    </>
  );
}
