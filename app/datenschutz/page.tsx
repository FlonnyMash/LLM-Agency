import { PrivacyPage } from "@/components/LegalPages";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/datenschutz/", "Datenschutz | Webfluence Agency");

export default function Page() {
  return <PrivacyPage />;
}
