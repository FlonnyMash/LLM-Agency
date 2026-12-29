import type { Metadata } from "next";
import { AiPage } from "@/components/neu/AiPage";
import { ai } from "@/components/neu/content";

export const metadata: Metadata = { title: ai.title, description: ai.description };

export default function Page() {
  return <AiPage />;
}
