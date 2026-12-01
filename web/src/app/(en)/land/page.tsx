import type { Metadata } from "next";

import { LandPage, landMetadata } from "@/components/pages/land-page";

export function generateMetadata(props: PageProps<"/land">): Promise<Metadata> {
  return landMetadata(props.searchParams, "en");
}

export default function Page(props: PageProps<"/land">) {
  return <LandPage searchParams={props.searchParams} lang="en" />;
}
