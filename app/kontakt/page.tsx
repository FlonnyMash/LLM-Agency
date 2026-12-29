import { ContactPage } from "@/components/ContactPage";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "/kontakt/",
  "Kontakt: Erstgespräch kostenlos | Webfluence Agency",
  "Schreiben Sie uns, worum es geht. Das erste Gespräch ist kostenlos: bei Ihnen in München und im Landkreis, per Video oder am Telefon.",
);

export default function Page() {
  return <ContactPage />;
}
