import type { Metadata } from "next";
import { GamesPage } from "@/components/neu/ServicePages";
import { games } from "@/components/neu/content";

export const metadata: Metadata = { title: games.title, description: games.description };

export default function Page() {
  return <GamesPage />;
}
