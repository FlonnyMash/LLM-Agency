import { JsonLd } from "@/components/JsonLd";
import { SocialPage } from "@/components/ServicePages";
import { link, social } from "@/components/content";
import { serviceData } from "@/lib/schema";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/leistungen/social-media/", social.title, social.description);

export default function Page() {
  return (
    <>
      <JsonLd data={serviceData(link.social, social.description)} />
      <SocialPage />
    </>
  );
}
