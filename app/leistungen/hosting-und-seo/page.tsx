import { JsonLd } from "@/components/JsonLd";
import { HostingPage } from "@/components/ServicePages";
import { hosting, link } from "@/components/content";
import { serviceData } from "@/lib/schema";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/leistungen/hosting-und-seo/", hosting.title, hosting.description);

export default function Page() {
  return (
    <>
      <JsonLd data={serviceData(link.hosting, hosting.description)} />
      <HostingPage />
    </>
  );
}
