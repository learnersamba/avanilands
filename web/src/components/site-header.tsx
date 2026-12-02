import { Phone } from "lucide-react";
import Link from "next/link";

import { AccountLink } from "@/components/account/account-link";
import { BrandMark } from "@/components/brand/brand-mark";
import { splitBrandName } from "@/lib/brand";
import { LanguageSwitch } from "@/components/language-switch";
import { NavLink } from "@/components/nav-link";
import { features } from "@/lib/features";
import { MobileMenu } from "@/components/mobile-menu";
import { Container } from "@/components/ui";
import { getSiteSettings } from "@/lib/data";
import { digits } from "@/lib/format";
import { i18n, type Lang } from "@/i18n";

/** The main menu, in one language. */
export function navLinks(lang: Lang) {
  const { t, lp } = i18n(lang);
  return [
    { href: lp("/"), label: t.nav.home },
    { href: lp("/land"), label: t.nav.browseLand },
    { href: lp("/locations"), label: t.nav.locations },
    { href: lp("/about"), label: t.nav.about },
    { href: lp("/contact"), label: t.nav.contact },
  ];
}

/**
 * The AVANILANDS logo: symbol, wordmark (AVANI in white or forest, LANDS in gold)
 * and the tagline. `light` = on a dark background (the default header and footer).
 */
export function Logo({
  light = true,
  name,
  descriptor,
  lang = "en",
}: {
  light?: boolean;
  name: string;
  /** The line under the name: the tagline. */
  descriptor?: string;
  lang?: Lang;
}) {
  const [first, last] = splitBrandName(name);
  const { t, lp } = i18n(lang);
  return (
    <Link href={lp("/")} className="flex min-w-0 items-center gap-2 sm:gap-2.5" aria-label={t.nav.homeLink(name)}>
      <BrandMark className="h-9 w-10 shrink-0 sm:h-11 sm:w-12" />
      <span className="flex flex-col">
        <span className="font-heading text-[1.15rem] font-bold leading-none tracking-[0.01em] min-[400px]:text-[1.3rem] sm:text-[1.45rem]">
          <span className={light ? "text-white" : "text-forest-dark"}>{first}</span>
          <span className={light ? "text-sand" : "text-sand-dark"}>{last}</span>
        </span>
        {descriptor && (
          <span
            className={`mt-1 hidden text-[11px] font-medium leading-none tracking-[0.03em] sm:block ${light ? "text-white/70" : "text-muted"}`}
          >
            {descriptor}
          </span>
        )}
      </span>
    </Link>
  );
}

export async function SiteHeader({ lang }: { lang: Lang }) {
  const settings = await getSiteSettings();
  const { t, lp } = i18n(lang);
  const links = navLinks(lang);
  return (
    <header className="sticky top-0 z-40 border-b border-sand/20 bg-forest-dark text-white">
      <Container className="flex h-[4.5rem] items-center justify-between gap-2 sm:gap-4 lg:gap-6">
        <Logo name={settings.company_name} descriptor={settings.tagline} lang={lang} />
        <nav aria-label={t.nav.main} className={`hidden items-center lg:flex ${lang === "en" ? "gap-7" : "gap-5"}`}>
          {links.map((link) => (
            <NavLink key={link.href} href={link.href} home={link.href === lp("/")}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {settings.phone && (
            <a
              href={`tel:+${digits(settings.phone)}`}
              className="mr-2 hidden items-center gap-2 text-[0.9rem] font-medium text-white/85 tabular-nums hover:text-sand xl:inline-flex"
            >
              <Phone className="h-4 w-4 text-sand" aria-hidden /> {settings.phone}
            </a>
          )}
          {/* Visible on phones too: many buyers look for Telugu first. */}
          <LanguageSwitch />
          <Link
            href={lp("/contact")}
            className="hidden rounded-md bg-sand px-4 py-2.5 font-heading text-[0.85rem] font-semibold text-forest-dark transition-colors hover:bg-[#C29F2E] sm:inline-flex"
          >
            {t.nav.enquireNow}
          </Link>
          {settings.phone && (
            <a
              href={`tel:+${digits(settings.phone)}`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-sand lg:hidden"
              aria-label={t.nav.callUs}
            >
              <Phone className="h-5 w-5" aria-hidden />
            </a>
          )}
          {features.customerAccounts && <AccountLink />}
          <MobileMenu links={links} />
        </div>
      </Container>
    </header>
  );
}
