import type { Metadata } from "next";
import { formatPrice, titleCase, type Product } from "@/lib/products";
import {
  COMING_SOON,
  OG_VERSION,
  OPEN_GRAPH_BASE,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_SHORT_NAME,
  SITE_URL,
} from "@/lib/site";

// Pages that shouldn't show up in search results (bag, checkout, admin, etc).
// They still get a proper title so a shared link reads correctly.
export const NO_INDEX: Metadata["robots"] = { index: false, follow: true };

// The shop and product pages stay out of search results until launch, so Google
// doesn't show the pieces before Drop 01. They come back with the COMING_SOON flag.
export const SHOP_ROBOTS: Metadata["robots"] = COMING_SOON ? NO_INDEX : undefined;

// A layout that sets its own title must pass the template on, or the pages
// beneath it lose the " — Undefined Department" suffix.
export const TITLE_TEMPLATE = `%s — ${SITE_NAME}`;

// Share preview for a product, used by both its shop page and its pre-order page.
// Both point at the same generated card under /shop/[slug]/og.jpg.
export function productMetadata(product: Product, path: string, title = titleCase(product.name)): Metadata {
  const description = `${formatPrice(product.price)}${product.preorder ? " · Pre-order now" : ""}. ${product.description}`;
  return {
    title,
    description,
    robots: SHOP_ROBOTS,
    alternates: { canonical: path },
    openGraph: {
      ...OPEN_GRAPH_BASE,
      url: path,
      images: [
        {
          // Versioned like SITE_OG_IMAGE: the card's "pre-order" badge changes with this flag
          url: `/shop/${product.slug}/og.jpg?v=${OG_VERSION}-${product.preorder ? "preorder" : "live"}`,
          width: 1200,
          height: 630,
          type: "image/jpeg",
          alt: `${product.name} — ${formatPrice(product.price)}`,
        },
      ],
    },
  };
}

// Home page structured data: tells Google the site name to show above results
// ("Undefined Department" rather than the bare domain) and the brand logo.
export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        name: SITE_NAME,
        // The old name stays as an alternate so searches for it still find the site
        alternateName: [SITE_SHORT_NAME, "Colombo Clothing", "colomboclothing.com"],
        url: `${SITE_URL}/`,
        publisher: { "@id": `${SITE_URL}/#organization` },
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: SITE_NAME,
        url: `${SITE_URL}/`,
        logo: `${SITE_URL}/images/udfdpt-logo.png`,
        description: SITE_DESCRIPTION,
      },
    ],
  };
}

// Product structured data so Google can show price and availability in results.
export function productJsonLd(product: Product) {
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    category: product.category,
    image: [
      product.shareImage ?? product.images[0].src,
      ...(product.colors?.flatMap((c) => c.images) ?? product.images).map((i) => i.src),
    ]
      .filter((src, i, all) => all.indexOf(src) === i)
      .map((src) => new URL(src, SITE_URL).toString()),
    brand: { "@type": "Brand", name: SITE_NAME },
    offers: {
      "@type": "Offer",
      url: new URL(`/shop/${product.slug}`, SITE_URL).toString(),
      price: product.price,
      priceCurrency: "LKR",
      availability: product.preorder ? "https://schema.org/PreOrder" : "https://schema.org/InStock",
    },
  };
}
