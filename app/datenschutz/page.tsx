import { PrivacyPage } from "@/components/LegalPages";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "/datenschutz/",
  "Datenschutz | Webfluence Agency",
  "Welche Daten beim Besuch dieser Website und bei einer Anfrage anfallen, wofür wir sie nutzen und welche Rechte Sie haben.",
);

export default function Page() {
  return <PrivacyPage />;
}
