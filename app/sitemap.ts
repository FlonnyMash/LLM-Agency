import type { MetadataRoute } from "next";
import { HOME, link, services } from "@/components/content";
import { siteConfig } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return [HOME, link.services, ...services.map((s) => s.href), link.about, link.contact, link.privacy].map((path) => ({
    url: `${siteConfig.url}${path}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: path === HOME ? 1 : 0.7,
  }));
}
