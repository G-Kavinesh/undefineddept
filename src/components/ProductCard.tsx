import Link from "next/link";
import Image from "next/image";
import { formatPrice, type Product, type ProductColor } from "@/lib/products";
import { splitName } from "@/components/product/ProductShowcase";

// One tile in the shop grid: a product, or one colour of it, shown from the back.
export default function ProductCard({ product, color }: { product: Product; color?: ProductColor }) {
  const images = color?.images ?? product.images;
  const first = images[0];
  const { shortName } = splitName(product.name);
  const href = `/shop/${product.slug}${color ? `?color=${encodeURIComponent(color.name)}` : ""}`;

  return (
    <Link href={href} className="ud-card">
      <div className="ud-card-media">
        <Image src={first.src} alt={first.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw" />
        {product.preorder && <span className="ud-card-tag">Pre-order</span>}
      </div>
      <div className="ud-card-info">
        <div>
          <div className="ud-card-name">{shortName}</div>
          {color && <div className="ud-label">{color.name}</div>}
        </div>
        <div className="ud-card-price">{formatPrice(product.price)}</div>
      </div>
    </Link>
  );
}
