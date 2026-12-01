import { ComparePage, compareMetadata } from "@/components/pages/compare-page";

export const metadata = compareMetadata("te");

export default function Page(props: PageProps<"/te/compare">) {
  return <ComparePage searchParams={props.searchParams} lang="te" />;
}
