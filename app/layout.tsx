import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Gabarito, Onest } from "next/font/google";
import { siteConfig } from "@/lib/site";
import "./globals.css";

const gabarito = Gabarito({ subsets: ["latin"], weight: ["900"], variable: "--font-gabarito", display: "swap" });
const onest = Onest({ subsets: ["latin"], variable: "--font-onest", display: "swap" });

export const viewport: Viewport = { themeColor: "#ffb0cf", width: "device-width", initialScale: 1, viewportFit: "cover", colorScheme: "only light" };

// The page has one set of colours. The lock asks Dark Reader not to darken them.
export const metadata: Metadata = { metadataBase: new URL(siteConfig.url), icons: { icon: "/favicon.svg" }, other: { "darkreader-lock": "true" } };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="de" className={`${gabarito.variable} ${onest.variable}`}>
      <body>{children}</body>
    </html>
  );
}
