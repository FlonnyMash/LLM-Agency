import { HostingPage } from "@/components/ServicePages";
import { hosting } from "@/components/content";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/leistungen/hosting-und-seo/", hosting.title, hosting.description);

export default function Page() {
  return <HostingPage />;
}
