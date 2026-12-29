import { ReelsPage } from "@/components/ServicePages";
import { reels } from "@/components/content";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/leistungen/reels-und-fotos/", reels.title, reels.description);

export default function Page() {
  return <ReelsPage />;
}
