import { link, services } from "@/components/content";
import { siteConfig } from "./site";

/**
 * Structured data for search engines (schema.org, as JSON-LD). It only repeats what the pages say.
 *
 * The agency is an Organization. Once street and postcode stand in the imprint, add them to the address
 * and change the type to LocalBusiness, which Google wants with a full address.
 */
const at = (path: string) => `${siteConfig.url}${path}`;
const AGENCY = { "@type": "Organization", "@id": at("/#agentur"), name: siteConfig.name, url: at("/") };
const REGION = [{ "@type": "City", name: "München" }, { "@type": "AdministrativeArea", name: "Landkreis München" }];
const GERMANY = { "@type": "Country", name: "Deutschland" };

/** The service in one search term, and whether we also take it on outside the region. */
const KIND: Record<string, { type: string; everywhere?: boolean }> = {
  [link.social]: { type: "Social-Media-Betreuung" },
  [link.content]: { type: "Reels, Videos und Fotos für Unternehmen" },
  [link.ads]: { type: "Social-Media-Werbung" },
  [link.web]: { type: "Webdesign", everywhere: true },
  [link.hosting]: { type: "Webhosting und Suchmaschinenoptimierung" },
  [link.ai]: { type: "KI-Automatisierung und App-Entwicklung", everywhere: true },
  [link.games]: { type: "Werbespiele (Advergames)", everywhere: true },
};

const service = (href: string) => {
  const { name } = services.find((s) => s.href === href)!;
  const { type, everywhere } = KIND[href];
  return { "@type": "Service", "@id": at(`${href}#leistung`), name, serviceType: type, url: at(href), areaServed: everywhere ? [...REGION, GERMANY] : REGION };
};

/** Home page: who we are, and the name of the website in the search results. */
export const homeData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      ...AGENCY,
      alternateName: "Webfluence",
      description: "Agentur für Webdesign, Werbespiele und Social Media in Putzbrunn bei München.",
      logo: at("/icon-512.png"),
      image: at("/share.jpg"),
      email: siteConfig.email,
      address: { "@type": "PostalAddress", addressLocality: "Putzbrunn", addressRegion: "Bayern", addressCountry: "DE" },
      areaServed: [...REGION, GERMANY],
      makesOffer: services.map((s) => ({ "@type": "Offer", itemOffered: service(s.href) })),
    },
    { "@type": "WebSite", "@id": at("/#website"), name: siteConfig.name, alternateName: "Webfluence", url: at("/"), inLanguage: "de", publisher: { "@id": AGENCY["@id"] } },
  ],
};

/** A service page: the service itself, and its place under "Leistungen". */
export const serviceData = (href: string, description: string) => {
  const s = service(href);
  return {
    "@context": "https://schema.org",
    "@graph": [
      { ...s, description, provider: AGENCY },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Leistungen", item: at(link.services) },
          { "@type": "ListItem", position: 2, name: s.name, item: s.url },
        ],
      },
    ],
  };
};
