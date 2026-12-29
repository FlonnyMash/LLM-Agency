import type { Metadata } from "next";
import { PrivacyPage } from "@/components/neu/LegalPages";

export const metadata: Metadata = { title: "Datenschutz | Webfluence Agency" };

export default function Page() {
  return <PrivacyPage />;
}
