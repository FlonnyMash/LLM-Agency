import { HomePage } from "@/components/HomePage";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "/",
  "Webfluence Agency: Marketing, Websites und Werbespiele",
  "Social Media, Reels, Anzeigen, Websites, KI und Werbespiele für kleine und mittlere Unternehmen. Aus Putzbrunn bei München.",
);

export default function Page() {
  return <HomePage />;
}
