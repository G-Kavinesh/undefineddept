"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import PageShell from "@/components/site/PageShell";
import ProductShowcase from "@/components/product/ProductShowcase";
import { useProducts } from "@/lib/product-context";

// A product's own page. `?color=BLACK` opens it on that colour (the shop and the
// home page link that way).
export default function ProductDetail({ slug }: { slug: string }) {
  const { getProduct } = useProducts();
  const product = getProduct(slug);
  const [picked, setPicked] = useState<string>();

  // ?color= is read in the browser rather than with useSearchParams, so the page
  // still renders in full on the server (and for search engines) on the first colour
  const search = useSyncExternalStore(noSubscribe, () => window.location.search, () => "");
  const requested = new URLSearchParams(search).get("color")?.toUpperCase();
  const color =
    picked ?? product?.colors?.find((c) => c.name === requested)?.name ?? product?.colors?.[0].name;

  if (!product) {
    return (
      <PageShell>
        <div className="ud-wrap" style={{ paddingTop: 96, paddingBottom: 96, textAlign: "center" }}>
          <h1 className="ud-display" style={{ fontSize: "clamp(30px, 4vw, 52px)", margin: 0 }}>
            Not found
          </h1>
          <p style={{ margin: "20px 0 32px", color: "var(--muted)", fontSize: 14 }}>
            This piece doesn&apos;t exist, or it&apos;s no longer in the shop.
          </p>
          <Link href="/shop" className="ud-btn">
            Back to shop <span className="ud-arrow">→</span>
          </Link>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <ProductShowcase product={product} color={color} onColour={setPicked} />
    </PageShell>
  );
}

// The address doesn't change while this page is open, so there's nothing to listen to
const noSubscribe = () => () => {};
