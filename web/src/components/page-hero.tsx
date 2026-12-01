import Link from "next/link";
import type { ReactNode } from "react";

import { Container } from "@/components/ui";
import { i18n, type Lang } from "@/i18n";

/** Title band at the top of inner pages, with optional breadcrumbs. */
export function PageHero({
  title,
  subtitle,
  crumbs = [],
  children,
  lang = "en",
}: {
  title: string;
  subtitle?: string;
  crumbs?: { href: string; label: string }[];
  children?: ReactNode;
  /** Crumb hrefs are given already in the page language; this sets "Home". */
  lang?: Lang;
}) {
  const { t, lp } = i18n(lang);
  return (
    <section className="bg-contours bg-forest-dark text-white">
      <Container className="py-10 sm:py-14 lg:py-16">
        {crumbs.length > 0 && (
          <nav aria-label={t.breadcrumb.label} className="mb-4 text-sm text-white/70">
            <ol className="flex flex-wrap items-center gap-2">
              <li><Link href={lp("/")} className="inline-block py-1.5 hover:text-sand">{t.breadcrumb.home}</Link></li>
              {crumbs.map((crumb) => (
                <li key={crumb.href} className="flex items-center gap-2">
                  <span aria-hidden>/</span>
                  <Link href={crumb.href} className="inline-block py-1.5 hover:text-sand">{crumb.label}</Link>
                </li>
              ))}
            </ol>
          </nav>
        )}
        <h1 className="max-w-3xl font-serif text-[2.4rem] leading-[1.08] sm:text-[3.4rem]">{title}</h1>
        {subtitle && <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/75">{subtitle}</p>}
        {children}
      </Container>
    </section>
  );
}
