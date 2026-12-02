import { LegalPage, legalMetadata } from "@/components/legal-page";

export const metadata = legalMetadata("terms", "te");

export default function TermsPage() {
  return <LegalPage page="terms" lang="te" />;
}
