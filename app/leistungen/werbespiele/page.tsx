import { GamesPage } from "@/components/ServicePages";
import { games } from "@/components/content";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/leistungen/werbespiele/", games.title, games.description);

export default function Page() {
  return <GamesPage />;
}
