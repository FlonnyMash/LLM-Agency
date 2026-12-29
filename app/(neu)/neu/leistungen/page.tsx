import type { Metadata } from "next";
import { OverviewPage } from "@/components/neu/OverviewPage";

export const metadata: Metadata = {
  title: "Leistungen: Marketing, Websites, KI und Werbespiele | Webfluence Agency",
  description: "Social Media, Reels und Fotos, Anzeigen, Websites, Hosting und SEO, KI und Apps, Werbespiele. Einzeln oder kombiniert.",
};

export default function Page() {
  return <OverviewPage />;
}
