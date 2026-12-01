import type { Metadata } from "next";

import { SiteShell } from "@/components/site-shell";
import { ogLocales } from "@/i18n";
import { getSiteSettings } from "@/lib/data";

/** Telugu pages under /te. Page titles and descriptions are Telugu too. */
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = `${settings.company_name} — ధృవీకరించిన భూములు అమ్మకానికి`;
  const description = `${settings.company_name} నేరుగా అమ్మే అనుమతి ఉన్న ప్లాట్లు, వ్యవసాయ భూములు. స్పష్టమైన పత్రాలు, బ్రోకర్లు లేరు.`;
  return {
    // "absolute": the English layout's "%s | Avanilands" must not wrap this one again.
    title: { absolute: title, template: `%s | ${settings.company_name}` },
    description,
    openGraph: { type: "website", siteName: settings.company_name, title, description, locale: ogLocales.te },
  };
}

export default function TeluguLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell lang="te">{children}</SiteShell>;
}
