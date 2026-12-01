import { ButtonLink, Container } from "@/components/ui";
import { i18n, type Lang } from "@/i18n";

/** "This page doesn't exist", with links back into the site. */
export function NotFoundContent({ lang }: { lang: Lang }) {
  const { t, lp } = i18n(lang);
  return (
    <Container className="py-16 text-center sm:py-24">
      <h1 className="font-serif text-[2.6rem] leading-tight text-forest-dark">{t.notFound.title}</h1>
      <p className="mt-4 text-ink/75">{t.notFound.text}</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <ButtonLink href={lp("/land")}>{t.notFound.browse}</ButtonLink>
        <ButtonLink href={lp("/")} variant="outline">
          {t.notFound.home}
        </ButtonLink>
      </div>
    </Container>
  );
}
