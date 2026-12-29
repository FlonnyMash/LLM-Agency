import { JsonLd } from "@/components/JsonLd";
import { WebPage } from "@/components/ServicePages";
import { link, web } from "@/components/content";
import { serviceData } from "@/lib/schema";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/leistungen/websites/", web.title, web.description);

export default function Page() {
  return (
    <>
      <JsonLd data={serviceData(link.web, web.description)} />
      <WebPage />
    </>
  );
}
