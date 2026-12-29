import { JsonLd } from "@/components/JsonLd";
import { ReelsPage } from "@/components/ServicePages";
import { link, reels } from "@/components/content";
import { serviceData } from "@/lib/schema";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/leistungen/reels-und-fotos/", reels.title, reels.description);

export default function Page() {
  return (
    <>
      <JsonLd data={serviceData(link.content, reels.description)} />
      <ReelsPage />
    </>
  );
}
