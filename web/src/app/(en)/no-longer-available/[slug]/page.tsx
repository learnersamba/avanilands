import { goneMetadata, NoLongerAvailablePage } from "@/components/pages/gone-page";

export const metadata = goneMetadata("en");

/**
 * Shown (with status 410) for archived properties — see src/proxy.ts — so
 * old links still help the visitor find similar land.
 */
export default function Page(props: PageProps<"/no-longer-available/[slug]">) {
  return <NoLongerAvailablePage params={props.params} lang="en" />;
}
