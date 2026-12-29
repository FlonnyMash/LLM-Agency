import { AdsPage } from "@/components/AdsPage";
import { JsonLd } from "@/components/JsonLd";
import { ads, link } from "@/components/content";
import { serviceData } from "@/lib/schema";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/leistungen/anzeigen/", ads.title, ads.description);

export default function Page() {
  return (
    <>
      <JsonLd data={serviceData(link.ads, ads.description)} />
      <AdsPage />
    </>
  );
}
