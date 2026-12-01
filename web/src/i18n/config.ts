/**
 * Website languages. English pages keep their addresses (/land); Telugu pages
 * live under /te (/te/land). Only the website's own text is translated:
 * property details, place names and admin-edited text stay as entered.
 */
export const languages = ["en", "te"] as const;
export type Lang = (typeof languages)[number];

/** Each language in its own script, for the switcher. */
export const languageNames: Record<Lang, string> = { en: "English", te: "తెలుగు" };

/** For <html lang>, hreflang and Open Graph. */
export const languageTags: Record<Lang, string> = { en: "en-IN", te: "te-IN" };
export const ogLocales: Record<Lang, string> = { en: "en_IN", te: "te_IN" };

/**
 * Pages that exist in English only: legal text (not machine-translated),
 * customer accounts and bookings (switched off), admin previews.
 */
const englishOnly = ["/terms", "/privacy", "/disclaimer", "/account", "/book", "/preview"];

function isEnglishOnly(path: string): boolean {
  return englishOnly.some((prefix) => path === prefix || path.startsWith(`${prefix}/`) || path.startsWith(`${prefix}?`));
}

export function isLang(value: unknown): value is Lang {
  return value === "en" || value === "te";
}

/** A site address in a language: "/land" → "/te/land" for Telugu. Other links pass through. */
export function localePath(lang: Lang, path: string): string {
  if (lang === "en" || !path.startsWith("/") || path.startsWith("//") || isEnglishOnly(path)) return path;
  if (path === "/") return "/te";
  if (path.startsWith("/?") || path.startsWith("/#")) return `/te${path.slice(1)}`;
  return `/te${path}`;
}

/** The language of a site address. */
export function langOfPath(pathname: string): Lang {
  return pathname === "/te" || pathname.startsWith("/te/") ? "te" : "en";
}

/** The English address of any page ("/te/land" → "/land"). */
export function englishPath(pathname: string): string {
  if (pathname === "/te") return "/";
  return pathname.startsWith("/te/") ? pathname.slice(3) : pathname;
}

/** The same page in another language (for the switcher). */
export function switchLanguagePath(pathname: string, to: Lang): string {
  return localePath(to, englishPath(pathname));
}
