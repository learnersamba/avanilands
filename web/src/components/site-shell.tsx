import type { ReactNode } from "react";
import { Suspense } from "react";

import { CompareTray } from "@/components/compare/compare-tray";
import { Marketing } from "@/components/consent/marketing";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { i18n, type Lang, languageTags } from "@/i18n";
import { LangProvider } from "@/i18n/client";
import { getSiteSettings } from "@/lib/data";

/**
 * Header, footer and floating buttons around every page, in one language.
 * Used by the (en) and /te layouts (and the "not found" page for unknown addresses).
 */
export async function SiteShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  const settings = await getSiteSettings();
  const { t } = i18n(lang);
  return (
    <LangProvider lang={lang}>
      <div lang={languageTags[lang]} className="flex flex-1 flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded bg-forest px-4 py-2 text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          {t.skipToContent}
        </a>
        <SiteHeader lang={lang} />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter lang={lang} />
        <WhatsAppButton lang={lang} />
        {/* Read the page address: kept out of the pre-rendered page. */}
        <Suspense fallback={null}>
          <CompareTray />
          {/* Campaign tags always; Meta Pixel only with consent (decision 133). */}
          <Marketing pixelId={process.env.NEXT_PUBLIC_META_PIXEL_ID ?? ""} enabled={settings.meta_ads_enabled} />
        </Suspense>
      </div>
    </LangProvider>
  );
}
