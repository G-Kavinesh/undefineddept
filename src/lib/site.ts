// True shows the coming soon page and closes every page but home and about (see proxy.ts).
// False puts the lead product on the home page with pre-orders open. The home page
// share image follows this flag too.
export const COMING_SOON = true;

export const SITE_NAME = "Undefined Department";
// Short form for tight spots: phone home-screen label, small print
export const SITE_SHORT_NAME = "UDFDPT.";
export const SITE_TITLE = "Undefined Department - Made in Colombo, Sri Lanka";
export const SITE_DESCRIPTION =
  "Everyday clothing made in Colombo, Sri Lanka. Free delivery in Colombo and suburbs, cash on delivery.";

// How the shop sells, in one place so every page says the same thing
// Pieces in the first drop, across every colour. Pre-orders stop once this many are
// held (cancelled ones free their piece again); see lib/stock.ts.
export const DROP_LIMIT = 30;
export const DELIVERY_NOTE = "Free delivery anywhere in Colombo and suburbs";
// Shown at checkout: outside the free area there is no set charge yet
export const DELIVERY_ELSEWHERE = "Outside Colombo and suburbs, we'll confirm delivery when we call.";
export const PAYMENT_NOTE = "Cash on delivery";
export const DELIVERY_TIME = "Delivery takes 3–5 business days once your order ships.";
export const RETURNS_NOTE =
  "All sales are final, so please check the size guide before you order. If your piece arrives faulty, email us and we'll sort it out.";

// The one address the site lives at. The old colomboclothing.com addresses redirect
// here (see next.config.ts), and canonical links, the sitemap and share images all
// use it. Must match the primary domain set in Vercel.
export const SITE_URL = "https://undefineddept.com";

// Vercel sets this at build time. Only production builds are indexable, so local
// and preview builds never end up in search results.
export const IS_PRODUCTION = process.env.VERCEL_ENV === "production";

// WhatsApp, iMessage, Slack, Discord and Telegram cache share images by URL, so
// share image URLs carry a version: it changes with the launch flag, and
// OG_VERSION is bumped whenever the card design or branding changes. Otherwise
// people would keep seeing the old card.
export const OG_VERSION = 8;

export const SITE_OG_IMAGE = {
  url: `/og.jpg?v=${OG_VERSION}-${COMING_SOON ? "soon" : "live"}`,
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: "Undefined Department — heavyweight oversize essentials from Sri Lanka",
};

// Child pages that set `openGraph` replace the parent's object wholesale, so they
// spread this in to keep the site name, type and fallback image.
export const OPEN_GRAPH_BASE = {
  type: "website" as const,
  siteName: SITE_NAME,
  locale: "en_US",
  images: [SITE_OG_IMAGE],
};
