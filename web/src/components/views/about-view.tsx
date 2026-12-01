import { ContactBand } from "@/components/contact-band";
import { contentIcons } from "@/components/icons";
import { PageHero } from "@/components/page-hero";
import { Container, SectionHeading, headingGap, pageY, sectionY } from "@/components/ui";
import { isPlaceholder, paragraphs, type SiteContent } from "@/lib/content";
import { i18n, type Lang } from "@/i18n";
import { storageUrl } from "@/lib/media";

export function AboutView({ content, lang = "en" }: { content: SiteContent; lang?: Lang }) {
  const { about, whyUs } = content;
  const { t, lp } = i18n(lang);
  // Skip the intro block until something is filled in (Admin → Content → About),
  // so the page doesn't open with an empty gap.
  const filled = (value: string) => value.trim() !== "" && !isPlaceholder(value);
  const hasIntro =
    Boolean(about.image_path) || filled(about.intro) || filled(about.mission) || filled(about.vision);
  return (
    <>
      <PageHero title={t.about.title} crumbs={[{ href: lp("/about"), label: t.about.title }]} lang={lang} />
      {hasIntro && (
        <Container className={`grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-12 ${pageY}`}>
          <div className="space-y-6 text-lg leading-relaxed text-ink/80">
            {about.image_path && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={storageUrl("site-assets", about.image_path)}
                alt=""
                className="aspect-[16/9] w-full rounded-xl object-cover"
              />
            )}
            {filled(about.intro) &&
              paragraphs(about.intro).map((text) => <p key={text}>{text}</p>)}
          </div>
          <div className="space-y-4">
            {filled(about.mission) && (
              <div className="rounded-xl bg-white p-6 ring-1 ring-line">
                <h2 className="font-serif text-[1.5rem] text-forest-dark">{t.about.mission}</h2>
                <p className="mt-2 text-ink/80">{about.mission}</p>
              </div>
            )}
            {filled(about.vision) && (
              <div className="rounded-xl bg-white p-6 ring-1 ring-line">
                <h2 className="font-serif text-[1.5rem] text-forest-dark">{t.about.vision}</h2>
                <p className="mt-2 text-ink/80">{about.vision}</p>
              </div>
            )}
          </div>
        </Container>
      )}

      <section className={`bg-white ${sectionY}`}>
        <Container>
          <SectionHeading title={t.about.values} />
          <div className={`${headingGap} grid gap-x-12 sm:grid-cols-3`}>
            {about.values.map((value) => (
              <div key={value.title} className="border-t border-sand py-6">
                <h3 className="font-serif text-[1.5rem] text-forest-dark">{value.title}</h3>
                <p className="mt-2 leading-relaxed text-muted">{value.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <Container className={sectionY}>
        <SectionHeading title={t.about.why} />
        <dl className={`${headingGap} grid gap-x-12 sm:grid-cols-2 lg:grid-cols-4`}>
          {whyUs.map((item) => {
            const Icon = contentIcons[item.icon] ?? contentIcons.badge;
            return (
              <div key={item.title} className="border-t border-line py-6">
                <dt className="flex items-center gap-3 font-serif text-[1.3rem] text-forest-dark">
                  <Icon className="h-5 w-5 shrink-0 text-sand-dark" strokeWidth={1.5} aria-hidden />
                  {item.title}
                </dt>
                <dd className="mt-2 leading-relaxed text-muted">{item.text}</dd>
              </div>
            );
          })}
        </dl>
      </Container>
      <ContactBand lang={lang} />
    </>
  );
}
