import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Gabarito, Onest } from "next/font/google";
import { siteConfig } from "@/lib/site";
import "./globals.css";

const gabarito = Gabarito({ subsets: ["latin"], weight: ["900"], variable: "--font-gabarito", display: "swap" });
const onest = Onest({ subsets: ["latin"], variable: "--font-onest", display: "swap" });

export const viewport: Viewport = { themeColor: "#ffb0cf", width: "device-width", initialScale: 1, viewportFit: "cover", colorScheme: "only light" };

// Browsers take the SVG. For its results Google lists ICO and PNG, but not SVG.
const icons: Metadata["icons"] = {
  icon: [
    { url: "/favicon.ico", sizes: "48x48" },
    { url: "/favicon.svg", type: "image/svg+xml" },
    { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
  ],
  apple: "/apple-touch-icon.png",
};

// The page has one set of colours. The lock asks Dark Reader not to darken them.
export const metadata: Metadata = { metadataBase: new URL(siteConfig.url), icons, other: { "darkreader-lock": "true" } };

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="de" className={`${gabarito.variable} ${onest.variable}`}>
      <body>{children}</body>
    </html>
  );
}
