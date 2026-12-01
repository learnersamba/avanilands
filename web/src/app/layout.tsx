import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Inter, Montserrat, Noto_Sans_Telugu, Playfair_Display } from "next/font/google";

import { AccountProvider } from "@/components/account/account-provider";
import { JsonLd } from "@/components/json-ld";
import { PageTracker } from "@/components/page-tracker";
import { getSiteSettings } from "@/lib/data";
import { env } from "@/lib/env";
import { organizationJsonLd } from "@/lib/structured-data";

import "./globals.css";

// Brand kit fonts: Inter for body text, Montserrat for the wordmark, buttons, prices
// and card titles, Playfair Display for page and section headings.
// "latin-ext" carries the rupee sign (₹); browsers fetch it only when it is used.
const body = Inter({ variable: "--font-body", subsets: ["latin", "latin-ext"], display: "swap" });
const head = Montserrat({
  variable: "--font-head",
  subsets: ["latin", "latin-ext"],
  weight: ["500", "600", "700"],
  display: "swap",
});
const display = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin", "latin-ext"],
  weight: ["600", "700"],
  display: "swap",
});
// Telugu pages (/te): the brand fonts have no Telugu letters, so each font
// stack falls back to Noto Sans Telugu. Only its Telugu subset is loaded, and
// browsers download it only on pages that show Telugu text.
const telugu = Noto_Sans_Telugu({
  variable: "--font-telugu",
  subsets: ["telugu"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = settings.seo_title ?? `${settings.company_name} — Verified land for sale`;
  const description =
    settings.seo_description ??
    `Approved plots, agricultural and farm land sold directly by ${settings.company_name}. Clear titles, no brokers.`;
  return {
    metadataBase: new URL(env.siteUrl),
    title: { default: title, template: `%s | ${settings.company_name}` },
    description,
    openGraph: { type: "website", siteName: settings.company_name, title, description, locale: "en_IN" },
    twitter: { card: "summary_large_image" },
  };
}

export const viewport: Viewport = { themeColor: "#0B3B2E" };

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const settings = await getSiteSettings();
  return (
    <html lang="en-IN" className={`${body.variable} ${head.variable} ${display.variable} ${telugu.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <JsonLd data={organizationJsonLd(settings, env.siteUrl)} />
        {/* Header, footer and the page itself: (en)/layout.tsx and te/layout.tsx (SiteShell). */}
        <AccountProvider>{children}</AccountProvider>
        <Suspense fallback={null}>
          <PageTracker />
        </Suspense>
      </body>
    </html>
  );
}
