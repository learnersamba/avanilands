import type { Metadata } from "next";

import { LandingPage, landingMetadata, landingStaticParams } from "@/components/pages/landing-page";

export const generateStaticParams = landingStaticParams;

export function generateMetadata(props: PageProps<"/[landing]/[city]">): Promise<Metadata> {
  return landingMetadata(props.params, "en");
}

export default function Page(props: PageProps<"/[landing]/[city]">) {
  return <LandingPage params={props.params} lang="en" />;
}
