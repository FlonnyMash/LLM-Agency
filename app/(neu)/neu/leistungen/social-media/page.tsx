import type { Metadata } from "next";
import { SocialPage } from "@/components/neu/ServicePages";
import { social } from "@/components/neu/content";

export const metadata: Metadata = { title: social.title, description: social.description };

export default function Page() {
  return <SocialPage />;
}
