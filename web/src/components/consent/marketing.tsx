"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

import { buttonClasses } from "@/components/ui";
import { useLang } from "@/i18n/client";
import { englishPath } from "@/i18n/config";
import { pageKey, searchFilters } from "@/lib/analytics";
import { attributionFromUrl } from "@/lib/attribution";
import {
  currentConsent,
  hasGlobalPrivacyControl,
  onReopenConsent,
  saveConsent,
  subscribeConsent,
} from "@/lib/consent-browser";
import { saveAttribution } from "@/lib/attribution-browser";
import { startPixel, stopPixel, trackMeta } from "@/lib/meta-pixel";

type Props = {
  /** Meta Pixel / dataset id; empty = advertising measurement not set up. */
  pixelId: string;
  /** Settings → Advertising switch (Super Admin). */
  enabled: boolean;
};

const NOT_READ = "not-read";
const serverSnapshot = () => NOT_READ;
const consentSnapshot = () => currentConsent() ?? "unset";
const noSubscription = () => () => {};

/**
 * Advertising on the website (decision 133):
 *  - always: remembers which campaign link (utm tags) started the visit, for
 *    the enquiry forms;
 *  - when advertising is set up and switched on: asks for consent, and only
 *    after a "yes" runs the Meta Pixel (page views, land searches).
 * Browsers that send Global Privacy Control are not asked and not tracked.
 */
export function Marketing({ pixelId, enabled }: Props) {
  const { t } = useLang();
  // /te pages follow the same rules as their English addresses.
  const pathname = englishPath(usePathname());
  const params = useSearchParams();
  const search = params.toString();
  const active = enabled && /^\d{5,20}$/.test(pixelId);
  const consent = useSyncExternalStore(subscribeConsent, consentSnapshot, serverSnapshot);
  const [reopened, setReopened] = useState(false);
  const gpc = useSyncExternalStore(noSubscription, hasGlobalPrivacyControl, () => false);

  useEffect(() => onReopenConsent(() => setReopened(true)), []);

  // Campaign tags from the address (any page can be an ad's landing page).
  useEffect(() => {
    const found = attributionFromUrl(new URL(window.location.href), Date.now());
    if (found) saveAttribution(found);
  }, [pathname, search]);

  const granted = active && !gpc && consent === "granted";

  useEffect(() => {
    if (granted) startPixel(pixelId);
    else stopPixel();
  }, [granted, pixelId]);

  // One PageView per page (in-app navigation included); a land search with
  // places or types also counts as a Search.
  const key = pageKey(pathname, search);
  useEffect(() => {
    if (!granted || pathname.startsWith("/preview")) return;
    trackMeta("PageView");
    if (pathname === "/land") {
      const { cities, types } = searchFilters(search);
      if (cities.length || types.length) {
        trackMeta("Search", { search_string: [...cities, ...types].join(" "), content_category: "land" });
      }
    }
    // `key` (not `search`): paging or sorting the same search is not a new page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [granted, key]);

  const showBanner = active && !gpc && consent !== NOT_READ && (consent === "unset" || reopened);
  if (!showBanner || pathname.startsWith("/preview")) return null;

  const choose = (choice: "granted" | "denied") => {
    saveConsent(choice);
    setReopened(false);
  };

  return (
    <section
      role="dialog"
      aria-modal="false"
      aria-labelledby="consent-title"
      className="fixed inset-x-3 bottom-3 z-50 rounded-xl border border-line bg-white p-5 text-ink shadow-2xl sm:left-5 sm:right-auto sm:max-w-md"
    >
      <h2 id="consent-title" className="font-serif text-lg text-forest">
        {t.consent.title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        {t.consent.text1}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-ink/80">
        {t.consent.text2Before} <strong className="font-medium">{t.consent.cookieChoices}</strong>{" "}
        {t.consent.text2After}{" "}
        <Link href="/privacy" hrefLang="en" className="font-medium text-forest underline">
          {t.consent.privacy}
        </Link>
      </p>
      <div className="mt-4 grid grid-cols-2 gap-3">
        <button type="button" onClick={() => choose("denied")} className={buttonClasses("outline", "px-3 py-2.5")}>
          {t.consent.no}
        </button>
        <button type="button" onClick={() => choose("granted")} className={buttonClasses("primary", "px-3 py-2.5")}>
          {t.consent.yes}
        </button>
      </div>
    </section>
  );
}
