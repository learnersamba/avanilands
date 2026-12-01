import { SiteShell } from "@/components/site-shell";

/** English pages: the addresses the site has always had (/land, /about …). */
export default function EnglishLayout({ children }: { children: React.ReactNode }) {
  return <SiteShell lang="en">{children}</SiteShell>;
}
