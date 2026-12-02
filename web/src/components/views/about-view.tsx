import { ArrowRight, Building2, HeartHandshake, MapPin, ScanSearch, ShieldCheck, Sprout } from "lucide-react";

import { CompanyDetails } from "@/components/company-details";
import { ContactBand } from "@/components/contact-band";
import { contentIcons } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { ButtonLink, Container, SectionHeading, headingGap, sectionY } from "@/components/ui";
import { isPlaceholder, paragraphs, type SiteContent } from "@/lib/content";
import type { SiteSettings } from "@/lib/data";
import { i18n, type Lang } from "@/i18n";
import { storageUrl } from "@/lib/media";

/** Icons for the values, in order (they are titles and text only in the content). */
const valueIcons = [ShieldCheck, ScanSearch, HeartHandshake];

export function AboutView({
  content,
  settings,
  stats,
  lang = "en",
}: {
  content: SiteContent;
  /** Company details for the "Who we are" card (left out in the admin preview). */
  settings?: SiteSettings;
  /** Live numbers for the banner: land for sale and towns with land. */
  stats?: { properties: number; towns: number };
  lang?: Lang;
}) {
  const { about, whyUs } = content;
  const { t, lp } = i18n(lang);
  const a = t.about;
  // Text still at its PLACEHOLDER wording (Admin → Content → About) is left out.
  const filled = (value: string) => value.trim() !== "" && !isPlaceholder(value);
  const intro = filled(about.intro) ? paragraphs(about.intro) : [a.defaultIntro];

  return (
    <>
      <PageHero title={a.title} subtitle={a.subtitle} crumbs={[{ href: lp("/about"), label: a.title }]} lang={lang}>
        {stats && (
          <dl className="mt-8 grid max-w-2xl grid-cols-3 divide-x divide-white/15 rounded-xl bg-white/5 ring-1 ring-white/10 backdrop-blur-sm">
            {[
              { value: String(stats.properties), label: a.statProperties },
              { value: String(stats.towns), label: a.statTowns },
              { value: "0", label: a.statBrokers },
            ].map((stat) => (
              <div key={stat.label} className="px-4 py-4 sm:px-6">
                <dt className="sr-only">{stat.label}</dt>
                <dd className="font-heading text-2xl font-bold text-sand tabular-nums sm:text-3xl">{stat.value}</dd>
                <dd className="mt-1 text-xs text-white/70 sm:text-sm">{stat.label}</dd>
              </div>
            ))}
          </dl>
        )}
      </PageHero>

      {/* Who we are: the story (or a plain introduction) beside the company behind the brand. */}
      <section className={`bg-white ${sectionY}`}>
        <Container className="grid items-start gap-10 lg:grid-cols-[1.35fr_1fr] lg:gap-14">
          <div>
            <p className="font-heading text-xs font-semibold uppercase tracking-[0.18em] text-sand-dark">{a.whoEyebrow}</p>
            <h2 className="mt-3 font-serif text-[2rem] leading-tight text-forest-dark sm:text-[2.5rem]">{a.whoTitle}</h2>
            {about.image_path && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={storageUrl("site-assets", about.image_path)}
                alt=""
                className="mt-6 aspect-[16/9] w-full rounded-xl object-cover"
              />
            )}
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink/80">
              {intro.map((text) => (
                <p key={text}>{text}</p>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href={lp("/land")}>
                {a.seeLand} <ArrowRight className="h-4 w-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href={lp("/contact")} variant="outline">
                {a.talkToUs}
              </ButtonLink>
            </div>
          </div>

          <div className="space-y-4">
            {settings && (
              <div className="rounded-2xl bg-forest-dark p-6 text-white shadow-[0_24px_48px_-28px_rgba(11,59,46,0.7)] sm:p-7">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/10">
                  <Building2 className="h-5 w-5 text-sand" aria-hidden />
                </span>
                <h3 className="mt-4 font-serif text-xl">{a.companyTitle}</h3>
                <CompanyDetails settings={settings} lang={lang} className="mt-3 text-white/80" />
                {settings.address && (
                  <p className="mt-4 flex items-start gap-2 border-t border-white/10 pt-4 text-sm text-white/80">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-sand" aria-hidden />
                    {settings.address}
                  </p>
                )}
              </div>
            )}
            {[
              { title: a.mission, text: about.mission },
              { title: a.vision, text: about.vision },
            ]
              .filter((block) => filled(block.text))
              .map((block) => (
                <div key={block.title} className="rounded-2xl bg-paper p-6 ring-1 ring-line">
                  <h3 className="flex items-center gap-2 font-serif text-xl text-forest-dark">
                    <Sprout className="h-5 w-5 text-forest-light" aria-hidden />
                    {block.title}
                  </h3>
                  <p className="mt-2 leading-relaxed text-ink/80">{block.text}</p>
                </div>
              ))}
          </div>
        </Container>
      </section>

      {/* What we stand for: numbered cards. */}
      {about.values.length > 0 && (
        <section className={sectionY}>
          <Container>
            <SectionHeading title={a.values} />
            <div className={`${headingGap} grid gap-6 sm:grid-cols-2 lg:grid-cols-3`}>
              {about.values.map((value, index) => {
                const Icon = valueIcons[index % valueIcons.length];
                return (
                  <div
                    key={value.title}
                    className="group relative overflow-hidden rounded-2xl bg-white p-7 ring-1 ring-line transition-shadow hover:shadow-[0_20px_40px_-28px_rgba(11,59,46,0.5)]"
                  >
                    <span
                      className="absolute right-5 top-3 font-serif text-6xl text-forest-dark/[0.06] tabular-nums"
                      aria-hidden
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-forest-dark text-sand transition-transform group-hover:-translate-y-0.5">
                      <Icon className="h-6 w-6" strokeWidth={1.75} aria-hidden />
                    </span>
                    <h3 className="mt-5 font-serif text-[1.5rem] text-forest-dark">{value.title}</h3>
                    <p className="mt-2 leading-relaxed text-ink/75">{value.text}</p>
                  </div>
                );
              })}
            </div>
          </Container>
        </section>
      )}

      {/* Why buyers choose us (light, so the page alternates before the green contact band). */}
      <section className={`bg-white ${sectionY}`}>
        <Container>
          <SectionHeading title={a.why} subtitle={a.whySubtitle} />
          <dl className={`${headingGap} grid gap-5 sm:grid-cols-2 lg:grid-cols-4`}>
            {whyUs.map((item) => {
              const Icon = contentIcons[item.icon] ?? contentIcons.badge;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-paper p-6 ring-1 ring-line transition-shadow hover:shadow-[0_20px_40px_-28px_rgba(11,59,46,0.5)]"
                >
                  <dt>
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-forest-dark">
                      <Icon className="h-5 w-5 text-sand" strokeWidth={1.75} aria-hidden />
                    </span>
                    <span className="mt-4 block font-serif text-[1.3rem] leading-snug text-forest-dark">{item.title}</span>
                  </dt>
                  <dd className="mt-2 leading-relaxed text-ink/75">{item.text}</dd>
                </div>
              );
            })}
          </dl>
        </Container>
      </section>

      <ContactBand lang={lang} />
    </>
  );
}
