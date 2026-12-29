import { AboutPage } from "@/components/AboutPage";
import { about } from "@/components/content";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta("/ueber-uns/", about.title, about.description);

export default function Page() {
  return <AboutPage />;
}
