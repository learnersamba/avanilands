import { ComparePage, compareMetadata } from "@/components/pages/compare-page";

export const metadata = compareMetadata("en");

export default function Page(props: PageProps<"/compare">) {
  return <ComparePage searchParams={props.searchParams} lang="en" />;
}
