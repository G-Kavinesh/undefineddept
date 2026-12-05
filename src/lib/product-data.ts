import type { Product, ProductColor } from "./products";

// Server-only: import this from server components, routes and metadata, never from a
// "use client" file. Pages that render the shop hand the list to ProductProvider as a
// prop, so it reaches the browser only when one of those pages is shown (and the
// proxy keeps them closed while the coming soon page is up).

// Pictures live in public/images/products/<code>-<colour>-<view>.webp. Back and front
// are flat mockups on the same light grey (#f5f5f5). The rest are photos so people can
// see the fit on both: "worn" and "model" (back and front, on him), then "worn2" and
// "model2" (back and front, on her). The tee is unisex. The back comes first: it
// carries the print and is the picture used on the home page, in the shop grid, the
// colour picker and the bag.
type View = "back" | "front" | "worn" | "model" | "worn2" | "model2";

const VIEW_ALT: Record<View, string> = {
  back: "back view",
  front: "front view",
  worn: "worn, seen from the back",
  model: "worn, front view",
  worn2: "worn, seen from the back",
  model2: "worn, front view",
};

function colorway(code: string, label: string, name: string, swatch: string, views: View[]): ProductColor {
  return {
    name,
    swatch,
    images: views.map((view) => ({
      src: `/images/products/${code}-${name.toLowerCase()}-${view}.webp`,
      alt: `${label} in ${name.toLowerCase()}, ${VIEW_ALT[view]}`,
      ...(view !== "back" && view !== "front" && { photo: true }),
    })),
  };
}

// The first drop: one tee in three colours, shown in this order.
const black = colorway("ud-01", "Undefined Tee 001", "BLACK", "#111111", ["back", "front", "worn", "model", "worn2", "model2"]);

const teeColors = [
  colorway("ud-01", "Undefined Tee 001", "BEIGE", "#e4dfc5", ["back", "front", "worn", "model", "worn2", "model2"]),
  black,
  colorway("ud-01", "Undefined Tee 001", "WHITE", "#ffffff", ["back", "front", "worn", "model", "worn2", "model2"]),
];

export const products: Product[] = [
  {
    slug: "ud-01-undefined-tee",
    name: "UNDEFINED TEE 001",
    price: 3000,
    category: "TEES",
    description:
      "Oversize unisex tee in 280gsm interlocked cotton. Dropped shoulders, a ribbed crew neck and an arched \"undefined\" print across the back, with the UDFDPT. script on the chest.",
    sizes: ["S", "M", "L"],
    images: black.images,
    colors: teeColors,
    imageRatio: "2 / 3",
    // Link previews keep the black tee
    shareImage: black.images[0].src,
    preorder: true,
    preorderNote: "Expected dispatch: 2–3 weeks",
  },
];

export function getProduct(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}
