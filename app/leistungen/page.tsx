import { OverviewPage } from "@/components/OverviewPage";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "/leistungen/",
  "Leistungen: Marketing, Websites, KI und Werbespiele | Webfluence Agency",
  "Social Media, Reels und Fotos, Anzeigen, Websites, Hosting und SEO, KI und Apps, Werbespiele. Einzeln oder kombiniert.",
);

export default function Page() {
  return <OverviewPage />;
}
