import { SocialPage } from "@/components/ServicePages";
import { social } from "@/components/content";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/leistungen/social-media/", social.title, social.description);

export default function Page() {
  return <SocialPage />;
}
