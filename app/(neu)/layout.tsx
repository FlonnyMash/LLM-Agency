import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Gabarito, Onest } from "next/font/google";
import { siteConfig } from "@/lib/site";
import "./neu.css";

/** Root layout of the redesign. It shares no styles, fonts or scripts with the current site. */
const gabarito = Gabarito({ subsets: ["latin"], weight: ["900"], variable: "--font-gabarito", display: "swap" });
const onest = Onest({ subsets: ["latin"], variable: "--font-onest", display: "swap" });

export const viewport: Viewport = { themeColor: "#ffb0cf", width: "device-width", initialScale: 1, viewportFit: "cover" };

/** A draft: not linked, not in the sitemap, not indexed. */
export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: "Webfluence Agency: Marketing, Websites und Werbespiele",
  description: "Social Media, Reels, Anzeigen, Websites, KI und Werbespiele für kleine und mittlere Unternehmen. Aus Putzbrunn bei München.",
  icons: { icon: "/neu-icon.svg" },
  robots: { index: false, follow: false },
};

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="de" className={`${gabarito.variable} ${onest.variable}`}>
      <body>{children}</body>
    </html>
  );
}
