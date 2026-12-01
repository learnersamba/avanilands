import type { Metadata } from "next";

import { NotFoundContent } from "@/components/not-found-content";
import { dict } from "@/i18n";

export const metadata: Metadata = { title: dict("te").notFound.metaTitle, robots: { index: false } };

/** Shown (with status 404) for unknown /te/land links — see src/proxy.ts. */
export default function ListingNotFound() {
  return <NotFoundContent lang="te" />;
}
