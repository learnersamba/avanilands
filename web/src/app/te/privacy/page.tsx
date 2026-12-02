import { LegalPage, legalMetadata } from "@/components/legal-page";

export const metadata = legalMetadata("privacy", "te");

export default function PrivacyPage() {
  return <LegalPage page="privacy" lang="te" />;
}
