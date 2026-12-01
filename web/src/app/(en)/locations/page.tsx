import { LocationsPage, locationsMetadata } from "@/components/pages/locations-page";

export const metadata = locationsMetadata("en");

export default function Page() {
  return <LocationsPage lang="en" />;
}
