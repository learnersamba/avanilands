import type { Metadata } from "next";

import { type Lang, localePath } from "@/i18n/config";

/**
 * Canonical address plus the same page in the other language (hreflang), so
 * Google shows Telugu searchers the Telugu page and English searchers the
 * English one. `path` is the English address ("/land/…").
 */
export function pageAlternates(lang: Lang, path: string): NonNullable<Metadata["alternates"]> {
  return {
    canonical: localePath(lang, path),
    languages: { "en-IN": path, "te-IN": localePath("te", path), "x-default": path },
  };
}
