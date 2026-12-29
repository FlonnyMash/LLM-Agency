import { HomePage } from "@/components/HomePage";
import { JsonLd } from "@/components/JsonLd";
import { homeData } from "@/lib/schema";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "/",
  "Webdesign und Werbespiele bei München | Webfluence Agency",
  "Ihre Agentur für Webdesign, Werbespiele und Social Media. Für kleine und mittlere Unternehmen in München und im Landkreis, das erste Gespräch ist kostenlos.",
);

export default function Page() {
  return (
    <>
      <JsonLd data={homeData} />
      <HomePage />
    </>
  );
}
