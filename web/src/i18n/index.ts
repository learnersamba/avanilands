import { type Lang, localePath } from "@/i18n/config";
import { type Dict, en } from "@/i18n/en";
import { te } from "@/i18n/te";

export type { Dict } from "@/i18n/en";
export * from "@/i18n/config";

const dictionaries: Record<Lang, Dict> = { en, te };

/** The website text for a language. */
export function dict(lang: Lang): Dict {
  return dictionaries[lang];
}

/** Text and a link helper for one language, for server components. */
export function i18n(lang: Lang) {
  return { lang, t: dictionaries[lang], lp: (path: string) => localePath(lang, path) };
}
