import { AdsPage } from "@/components/AdsPage";
import { ads } from "@/components/content";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/leistungen/anzeigen/", ads.title, ads.description);

export default function Page() {
  return <AdsPage />;
}
