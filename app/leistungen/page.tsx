import { OverviewPage } from "@/components/OverviewPage";
import { overview } from "@/components/content";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/leistungen/", overview.title, overview.description);

export default function Page() {
  return <OverviewPage />;
}
