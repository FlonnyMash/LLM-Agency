import type { Metadata } from "next";
import { NotFoundPage } from "@/components/NotFoundPage";

export const metadata: Metadata = { title: "Seite nicht gefunden | Webfluence Agency" };

export default function NotFound() {
  return <NotFoundPage />;
}
