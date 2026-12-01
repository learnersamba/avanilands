import type { Metadata } from "next";

import { PropertyPage, propertyMetadata, propertyStaticParams } from "@/components/pages/property-page";

export const generateStaticParams = propertyStaticParams;

export function generateMetadata(props: PageProps<"/te/land/[slug]">): Promise<Metadata> {
  return propertyMetadata(props.params, "te");
}

/**
 * A property page. Old links, archived and unknown properties are handled
 * before this renders (src/proxy.ts).
 */
export default function Page(props: PageProps<"/te/land/[slug]">) {
  return <PropertyPage params={props.params} lang="te" />;
}
