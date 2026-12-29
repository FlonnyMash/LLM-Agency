import type { Metadata } from "next";
import { AboutPage } from "@/components/neu/AboutPage";
import { about } from "@/components/neu/content";

export const metadata: Metadata = { title: about.title, description: about.description };

export default function Page() {
  return <AboutPage />;
}
