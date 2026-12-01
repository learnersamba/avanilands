"use client";

import { createContext, type ReactNode, useContext } from "react";

import { i18n } from "@/i18n";
import type { Lang } from "@/i18n/config";

const LangContext = createContext<Lang>("en");

/** Set once per language section (the (en) and /te layouts). */
export function LangProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  return <LangContext.Provider value={lang}>{children}</LangContext.Provider>;
}

/** Text and a link helper in client components: `const { t, lp } = useLang()`. */
export function useLang() {
  return i18n(useContext(LangContext));
}
