import type { Metadata } from "next";
import { ImprintPage } from "@/components/neu/LegalPages";

export const metadata: Metadata = { title: "Impressum | Webfluence Agency" };

export default function Page() {
  return <ImprintPage />;
}
