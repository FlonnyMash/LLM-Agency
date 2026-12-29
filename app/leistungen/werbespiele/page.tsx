import { JsonLd } from "@/components/JsonLd";
import { GamesPage } from "@/components/ServicePages";
import { games, link } from "@/components/content";
import { serviceData } from "@/lib/schema";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/leistungen/werbespiele/", games.title, games.description);

export default function Page() {
  return (
    <>
      <JsonLd data={serviceData(link.games, games.description)} />
      <GamesPage />
    </>
  );
}
