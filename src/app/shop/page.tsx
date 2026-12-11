"use client";

import PageShell from "@/components/site/PageShell";
import ProductCard from "@/components/ProductCard";
import { useProducts } from "@/lib/product-context";
import type { Product, ProductColor } from "@/lib/products";
import s from "./shop.module.css";

// Every piece, one tile per colour
export default function Shop() {
  const { products } = useProducts();
  const tiles = products.flatMap((p): { product: Product; color?: ProductColor }[] =>
    p.colors?.length ? p.colors.map((c) => ({ product: p, color: c })) : [{ product: p, color: undefined }]
  );

  return (
    <PageShell>
      <header className={`ud-wrap ${s.masthead}`}>
        <div className={s.heading}>
          <h1>Shop</h1>
          <p>{tiles.length} {tiles.length === 1 ? "piece" : "pieces"}</p>
        </div>
      </header>
      {/* As many columns as tiles, up to three, so two pieces fill the width */}
      <div className="ud-grid" style={{ "--cols": Math.min(tiles.length, 3) } as React.CSSProperties}>
        {tiles.map(({ product, color }) => (
          <ProductCard key={`${product.slug}-${color?.name ?? ""}`} product={product} color={color} />
        ))}
      </div>
    </PageShell>
  );
}
