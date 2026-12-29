import type { Metadata } from "next";

export const siteConfig = {
  name: "Webfluence Agency",
  // Change this one line once webfluence-agency.com is connected.
  url: "https://llm-agency.pages.dev",
  email: "hello@webfluence-agency.com",
} as const;

/** Title, description, canonical address and share picture of a page. */
export const pageMeta = (path: string, title: string, description?: string, index = true): Metadata => ({
  title,
  description,
  alternates: { canonical: path },
  openGraph: {
    type: "website", locale: "de_DE", siteName: siteConfig.name, url: path, title, description,
    images: [{ url: "/share.jpg", width: 1200, height: 630, alt: "Ihr Marketing auf den Punkt. Webfluence Agency" }],
  },
  twitter: { card: "summary_large_image", title, description },
  ...(index ? {} : { robots: { index: false, follow: true } }),
});
