"use client";

import { Container } from "@/components/ui";
import { useLang } from "@/i18n/client";

/** Shown when a page fails to load, with a "try again" button. */
export function ErrorContent({ reset }: { reset: () => void }) {
  const { t } = useLang();
  return (
    <Container className="py-16 text-center sm:py-24">
      <h1 className="font-serif text-4xl text-forest">{t.error.title}</h1>
      <p className="mt-4 text-ink/75">{t.error.text}</p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 rounded-lg bg-forest px-5 py-3 text-sm font-semibold text-white hover:bg-forest-dark"
      >
        {t.error.retry}
      </button>
    </Container>
  );
}
