import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";

import { CookieChoicesButton } from "@/components/consent/cookie-choices-button";
import { Logo } from "@/components/site-header";
import { Container } from "@/components/ui";
import { registrations, withoutFinalDot } from "@/components/company-details";
import { getLocations, getSiteSettings } from "@/lib/data";
import { digits } from "@/lib/format";
import { i18n, type Lang } from "@/i18n";

export async function SiteFooter({ lang }: { lang: Lang }) {
  const [settings, locations] = await Promise.all([getSiteSettings(), getLocations()]);
  const { t, lp } = i18n(lang);
  const hasContact = Boolean(settings.phone || settings.email || settings.address);
  return (
    <footer className="border-t border-white/10 bg-forest-dark text-white/85">
      <Container className={`grid gap-10 py-14 sm:grid-cols-2 ${hasContact ? "lg:grid-cols-4" : "lg:grid-cols-[1.4fr_1fr_1fr]"}`}>
        <div className="space-y-4">
          <Logo name={settings.company_name} descriptor={settings.tagline} lang={lang} />
          <p className="text-sm leading-relaxed">{t.footer.blurb(settings.company_name)}</p>
        </div>

        <div>
          <h2 className="font-heading text-base font-semibold text-white">{t.footer.explore}</h2>
          <ul className="mt-3 space-y-0.5 text-[0.95rem]">
            <li><Link href={lp("/land")} className="inline-block py-1.5 hover:text-sand">{t.footer.allLand}</Link></li>
            <li><Link href={lp("/locations")} className="inline-block py-1.5 hover:text-sand">{t.footer.locations}</Link></li>
            <li><Link href={lp("/about")} className="inline-block py-1.5 hover:text-sand">{t.footer.about}</Link></li>
            <li><Link href={lp("/faq")} className="inline-block py-1.5 hover:text-sand">{t.footer.faq}</Link></li>
            <li><Link href={lp("/contact")} className="inline-block py-1.5 hover:text-sand">{t.footer.contact}</Link></li>
          </ul>
        </div>

        <div>
          <h2 className="font-heading text-base font-semibold text-white">{t.footer.locationsTitle}</h2>
          <ul className="mt-3 space-y-0.5 text-[0.95rem]">
            {locations.slice(0, 6).map((location) => (
              <li key={location.id}>
                <Link href={lp(`/land-for-sale/${location.slug}`)} className="inline-block py-1.5 hover:text-sand">
                  {t.footer.landIn(location.city)}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Hidden until Settings has at least one way to reach the company. */}
        {hasContact && (
          <div>
            <h2 className="font-heading text-base font-semibold text-white">{t.footer.contactTitle}</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {settings.phone && (
                <li className="flex items-start gap-2">
                  <Phone className="mt-0.5 h-4 w-4 text-sand" aria-hidden />
                  <a href={`tel:+${digits(settings.phone)}`} className="inline-block py-1.5 hover:text-sand">{settings.phone}</a>
                </li>
              )}
              {settings.email && (
                <li className="flex items-start gap-2">
                  <Mail className="mt-0.5 h-4 w-4 text-sand" aria-hidden />
                  <a href={`mailto:${settings.email}`} className="inline-block py-1.5 hover:text-sand">{settings.email}</a>
                </li>
              )}
              {settings.address && (
                <li className="flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sand" aria-hidden />
                  <span>{settings.address}</span>
                </li>
              )}
              {settings.office_hours && <li className="text-white/60">{settings.office_hours}</li>}
            </ul>
          </div>
        )}
      </Container>
      <div className="border-t border-white/10">
        <Container className="flex flex-col gap-3 py-6 text-[0.8rem] text-white/70 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <p>{t.footer.rights(settings.company_name, withoutFinalDot(settings.legal_name))}</p>
            {registrations(settings).length > 0 && (
              <p>{registrations(settings).map(([label, value]) => `${label}: ${value}`).join(" · ")}</p>
            )}
          </div>
          <nav aria-label={t.footer.legal} className="flex flex-wrap gap-x-5">
            <Link href={lp("/terms")} className="inline-block py-1.5 hover:text-sand">{t.footer.terms}</Link>
            <Link href={lp("/privacy")} className="inline-block py-1.5 hover:text-sand">{t.footer.privacy}</Link>
            {settings.meta_ads_enabled && process.env.NEXT_PUBLIC_META_PIXEL_ID && (
              <CookieChoicesButton className="inline-block py-1.5 hover:text-sand" label={t.footer.cookieChoices} />
            )}
            <Link href={lp("/disclaimer")} className="inline-block py-1.5 hover:text-sand">{t.footer.disclaimer}</Link>
          </nav>
        </Container>
      </div>
    </footer>
  );
}
