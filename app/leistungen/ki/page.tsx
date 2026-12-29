import { AiPage } from "@/components/AiPage";
import { JsonLd } from "@/components/JsonLd";
import { ai, link } from "@/components/content";
import { serviceData } from "@/lib/schema";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/leistungen/ki/", ai.title, ai.description);

export default function Page() {
  return (
    <>
      <JsonLd data={serviceData(link.ai, ai.description)} />
      <AiPage />
    </>
  );
}
