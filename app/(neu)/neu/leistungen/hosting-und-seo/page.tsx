import type { Metadata } from "next";
import { HostingPage } from "@/components/neu/ServicePages";
import { hosting } from "@/components/neu/content";

export const metadata: Metadata = { title: hosting.title, description: hosting.description };

export default function Page() {
  return <HostingPage />;
}
