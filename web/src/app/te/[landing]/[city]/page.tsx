import type { Metadata } from "next";

import { LandingPage, landingMetadata, landingStaticParams } from "@/components/pages/landing-page";

export const generateStaticParams = landingStaticParams;

export function generateMetadata(props: PageProps<"/te/[landing]/[city]">): Promise<Metadata> {
  return landingMetadata(props.params, "te");
}

export default function Page(props: PageProps<"/te/[landing]/[city]">) {
  return <LandingPage params={props.params} lang="te" />;
}
