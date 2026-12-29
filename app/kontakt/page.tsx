import { ContactPage } from "@/components/ContactPage";
import { pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "/kontakt/",
  "Kontakt | Webfluence Agency",
  "Schreiben Sie uns, worum es geht. Webfluence Agency meldet sich per E-Mail bei Ihnen.",
);

export default function Page() {
  return <ContactPage />;
}
