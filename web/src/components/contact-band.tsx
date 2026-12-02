import { Mail, MessageCircle, Phone } from "lucide-react";

import { ButtonAnchor, ButtonLink, Container } from "@/components/ui";
import { getSiteSettings } from "@/lib/data";
import { digits, whatsappLink } from "@/lib/format";
import { i18n, type Lang } from "@/i18n";

/** "Talk to us" band near the bottom of most pages. */
export async function ContactBand({ lang = "en" }: { lang?: Lang }) {
  const settings = await getSiteSettings();
  const { t, lp } = i18n(lang);
  return (
    <section className="bg-contours bg-forest py-12 text-white sm:py-16" aria-labelledby="contact-band-title">
      <Container className="flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <h2 id="contact-band-title" className="font-serif text-[2rem] leading-tight sm:text-[2.6rem]">
            {t.contactBand.title}
          </h2>
          <p className="mt-4 text-lg text-white/75">
            {t.contactBand.text}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {settings.phone && (
            <ButtonAnchor href={`tel:+${digits(settings.phone)}`} variant="light">
              <Phone className="h-4 w-4" aria-hidden /> {t.contactBand.call(settings.phone)}
            </ButtonAnchor>
          )}
          {settings.whatsapp && (
            <ButtonAnchor href={whatsappLink(settings.whatsapp)} target="_blank" rel="noopener" variant="gold">
              <MessageCircle className="h-4 w-4" aria-hidden /> {t.contactBand.whatsapp}
            </ButtonAnchor>
          )}
          <ButtonLink href={lp("/contact")} variant={settings.whatsapp ? "light" : "gold"}>
            <Mail className="h-4 w-4" aria-hidden /> {t.contactBand.enquiry}
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
