import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { PropertyGrid } from "@/components/property-card";
import { ButtonLink, Container } from "@/components/ui";
import { dict, i18n, type Lang } from "@/i18n";
import { getPropertyRoute, getRelatedProperties } from "@/lib/data";

type Params = Promise<{ slug: string }>;

export function goneMetadata(lang: Lang): Metadata {
  return { title: dict(lang).gone.title, robots: { index: false } };
}

/**
 * Shown (with status 410) for archived properties — see src/proxy.ts — so
 * old links still help the visitor find similar land.
 */
export function NoLongerAvailablePage({ params, lang }: { params: Params; lang: Lang }) {
  return (
    <Suspense fallback={<div className="py-24" />}>
      <Content params={params} lang={lang} />
    </Suspense>
  );
}

async function Content({ params, lang }: { params: Params; lang: Lang }) {
  const { t, lp } = i18n(lang);
  const { slug } = await params;
  const route = await getPropertyRoute(slug);
  if (!route || route.state !== "archived") notFound();
  const related = await getRelatedProperties({
    id: "00000000-0000-0000-0000-000000000000",
    property_type_id: route.property_type_id,
    location_id: route.location_id,
  });
  return (
    <>
      <Container className="py-10 text-center sm:py-14">
        <p className="font-medium text-sand-dark">{t.gone.title}</p>
        <h1 className="mx-auto mt-4 max-w-2xl font-serif text-3xl text-forest sm:text-4xl">{route.title}</h1>
        <p className="mx-auto mt-4 max-w-xl text-ink/75">
          {t.gone.text(route.city)}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href={lp("/land")}>{t.gone.browse}</ButtonLink>
          <ButtonLink href={lp("/contact")} variant="outline">
            {t.listing.tellUs}
          </ButtonLink>
        </div>
      </Container>
      {related.length > 0 && (
        <section className="border-t border-line bg-white py-10 sm:py-14" aria-labelledby="similar-title">
          <Container>
            <h2 id="similar-title" className="font-serif text-3xl text-forest">
              {t.property.similar}
            </h2>
            <div className="mt-8">
              <PropertyGrid properties={related} lang={lang} />
            </div>
          </Container>
        </section>
      )}
    </>
  );
}
