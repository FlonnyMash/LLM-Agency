import type { Metadata } from "next";
import { WebPage } from "@/components/neu/ServicePages";
import { web } from "@/components/neu/content";

export const metadata: Metadata = { title: web.title, description: web.description };

export default function Page() {
  return <WebPage />;
}
