import type { Metadata } from "next";
import { ReelsPage } from "@/components/neu/ServicePages";
import { reels } from "@/components/neu/content";

export const metadata: Metadata = { title: reels.title, description: reels.description };

export default function Page() {
  return <ReelsPage />;
}
