import type { Metadata } from "next";

import { LandPage, landMetadata } from "@/components/pages/land-page";

export function generateMetadata(props: PageProps<"/te/land">): Promise<Metadata> {
  return landMetadata(props.searchParams, "te");
}

export default function Page(props: PageProps<"/te/land">) {
  return <LandPage searchParams={props.searchParams} lang="te" />;
}
