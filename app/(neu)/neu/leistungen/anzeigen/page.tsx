import type { Metadata } from "next";
import { AdsPage } from "@/components/neu/AdsPage";
import { ads } from "@/components/neu/content";

export const metadata: Metadata = { title: ads.title, description: ads.description };

export default function Page() {
  return <AdsPage />;
}
