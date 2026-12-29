import { WebPage } from "@/components/ServicePages";
import { web } from "@/components/content";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/leistungen/websites/", web.title, web.description);

export default function Page() {
  return <WebPage />;
}
