"use client";

import { Languages } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

import { useLang } from "@/i18n/client";
import { languageNames, switchLanguagePath } from "@/i18n/config";

const base =
  "inline-flex items-center gap-1.5 rounded-md px-1.5 py-1.5 text-sm font-medium text-white/80 transition-colors hover:text-sand sm:px-2";

/**
 * "తెలుగు" on English pages, "English" on Telugu pages: the same page in the
 * other language (filters kept). Before the address is known it links to the
 * other language's home page.
 */
export function LanguageSwitch({ className = "" }: { className?: string }) {
  const { lang } = useLang();
  const other = lang === "en" ? "te" : "en";
  return (
    <Suspense fallback={<SwitchLink href={other === "te" ? "/te" : "/"} other={other} className={className} />}>
      <CurrentPageSwitch other={other} className={className} />
    </Suspense>
  );
}

function CurrentPageSwitch({ other, className }: { other: "en" | "te"; className: string }) {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  const href = switchLanguagePath(pathname, other) + (query ? `?${query}` : "");
  return <SwitchLink href={href} other={other} className={className} />;
}

function SwitchLink({ href, other, className }: { href: string; other: "en" | "te"; className: string }) {
  const { t } = useLang();
  return (
    <Link
      href={href}
      hrefLang={other === "te" ? "te-IN" : "en-IN"}
      lang={other === "te" ? "te" : "en"}
      prefetch={false}
      title={other === "te" ? t.langSwitch.te : t.langSwitch.en}
      className={`${base} ${className}`}
    >
      {/* The icon only where there is room; the language name always shows. */}
      <Languages className="hidden h-4 w-4 min-[400px]:block" aria-hidden />
      {languageNames[other]}
    </Link>
  );
}
