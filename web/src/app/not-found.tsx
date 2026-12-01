import { NotFoundContent } from "@/components/not-found-content";
import { SiteShell } from "@/components/site-shell";

/** Unknown addresses (outside any page): shown with the full English header and footer. */
export default function NotFound() {
  return (
    <SiteShell lang="en">
      <NotFoundContent lang="en" />
    </SiteShell>
  );
}
