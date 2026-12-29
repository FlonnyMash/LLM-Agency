import { AiPage } from "@/components/AiPage";
import { ai } from "@/components/content";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/leistungen/ki/", ai.title, ai.description);

export default function Page() {
  return <AiPage />;
}
