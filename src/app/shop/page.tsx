"use client";

import PageShell, { PageHead } from "@/components/site/PageShell";
import ProductCard from "@/components/ProductCard";
import { useProducts } from "@/lib/product-context";
import type { Product, ProductColor } from "@/lib/products";

// Every piece, one tile per colour
export default function Shop() {
  const { products } = useProducts();
  const tiles = products.flatMap((p): { product: Product; color?: ProductColor }[] =>
    p.colors?.length ? p.colors.map((c) => ({ product: p, color: c })) : [{ product: p, color: undefined }]
  );

  return (
    <PageShell>
      <PageHead label="(Shop) All pieces" title="Shop" aside={`${tiles.length} ${tiles.length === 1 ? "piece" : "pieces"}`} />
      {/* As many columns as tiles, up to three, so two pieces fill the width */}
      <div className="ud-grid" style={{ "--cols": Math.min(tiles.length, 3) } as React.CSSProperties}>
        {tiles.map(({ product, color }) => (
          <ProductCard key={`${product.slug}-${color?.name ?? ""}`} product={product} color={color} />
        ))}
      </div>
    </PageShell>
  );
}
