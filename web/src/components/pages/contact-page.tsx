import { Building2, Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import type { Metadata } from "next";
import type { ReactNode } from "react";

import { CompanyDetails } from "@/components/company-details";
import { EnquiryForm } from "@/components/enquiry/enquiry-form";
import { PageHero } from "@/components/page-hero";
import { ButtonAnchor, Container } from "@/components/ui";
import { getSiteSettings } from "@/lib/data";
import { digits, whatsappLink } from "@/lib/format";
import { dict, i18n, type Lang } from "@/i18n";
import { pageAlternates } from "@/i18n/seo";

export function contactMetadata(lang: Lang): Metadata {
  const t = dict(lang).contact;
  return { title: t.title, description: t.metaDescription, alternates: pageAlternates(lang, "/contact") };
}

export async function ContactPage({ lang }: { lang: Lang }) {
  const settings = await getSiteSettings();
  const { t, lp } = i18n(lang);
  const c = t.contact;
  return (
    <>
      <PageHero
        title={c.title}
        subtitle={c.subtitle}
        crumbs={[{ href: lp("/contact"), label: c.crumb }]}
        lang={lang}
      />
      <Container className="grid gap-10 py-10 sm:py-14 lg:grid-cols-2">
        <div className="space-y-4">
          {settings.phone && (
            <ContactRow icon={<Phone />} title={c.call}>
              <a href={`tel:+${digits(settings.phone)}`} className="text-forest hover:underline">{settings.phone}</a>
            </ContactRow>
          )}
          {settings.whatsapp && (
            <ContactRow icon={<MessageCircle />} title="WhatsApp">
              <ButtonAnchor
                href={whatsappLink(settings.whatsapp, t.whatsapp.greeting)}
                target="_blank"
                rel="noopener"
                variant="gold"
                className="mt-1"
              >
                {c.startChat}
              </ButtonAnchor>
            </ContactRow>
          )}
          {settings.email && (
            <ContactRow icon={<Mail />} title={c.email}>
              <a href={`mailto:${settings.email}`} className="text-forest hover:underline">{settings.email}</a>
            </ContactRow>
          )}
          {settings.address && (
            <ContactRow icon={<MapPin />} title={c.office}>
              {settings.address}
            </ContactRow>
          )}
          {settings.office_hours && (
            <ContactRow icon={<Clock />} title={c.hours}>
              {settings.office_hours}
            </ContactRow>
          )}
          <ContactRow icon={<Building2 />} title={c.company}>
            <CompanyDetails settings={settings} lang={lang} />
          </ContactRow>
        </div>

        <div className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-line sm:p-8">
          <h2 className="font-serif text-2xl text-forest">{c.formTitle}</h2>
          <div className="mt-6">
            <EnquiryForm
              idPrefix="contact"
              source="contact_page"
              whatsappHref={settings.whatsapp ? whatsappLink(settings.whatsapp, c.sentWhatsapp) : null}
            />
          </div>
        </div>
      </Container>
    </>
  );
}

function ContactRow({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) {
  return (
    <div className="flex gap-4 rounded-xl bg-white p-5 ring-1 ring-line">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-sand-light text-forest [&_svg]:h-5 [&_svg]:w-5">
        {icon}
      </span>
      <div>
        <h2 className="font-semibold text-ink">{title}</h2>
        <div className="mt-1 text-ink/80">{children}</div>
      </div>
    </div>
  );
}
