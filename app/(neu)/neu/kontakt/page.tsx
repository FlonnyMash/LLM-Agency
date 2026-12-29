import type { Metadata } from "next";
import { ContactPage } from "@/components/neu/ContactPage";

export const metadata: Metadata = {
  title: "Kontakt | Webfluence Agency",
  description: "Schreiben Sie uns, worum es geht. Webfluence Agency meldet sich per E-Mail bei Ihnen.",
};

export default function Page() {
  return <ContactPage />;
}
