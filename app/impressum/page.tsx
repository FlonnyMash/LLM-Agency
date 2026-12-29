import { ImprintPage } from "@/components/LegalPages";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/impressum/", "Impressum | Webfluence Agency", undefined, false);

export default function Page() {
  return <ImprintPage />;
}
