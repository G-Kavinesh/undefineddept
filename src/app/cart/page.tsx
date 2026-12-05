"use client";

import Image from "next/image";
import Link from "next/link";
import PageShell, { PageHead } from "@/components/site/PageShell";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/products";

export default function CartPage() {
  const { items, removeItem, updateQuantity, totalItems, totalPrice } = useCart();

  return (
    <PageShell>
      <PageHead label="(Bag)" title="Your bag" aside={`${totalItems} ${totalItems === 1 ? "item" : "items"}`} />

      {items.length === 0 ? (
        <div className="ud-wrap" style={{ paddingTop: 64, paddingBottom: 112 }}>
          <p style={{ margin: "0 0 28px", fontSize: 14, color: "var(--muted)" }}>Your bag is empty.</p>
          <Link href="/shop" className="ud-btn">
            Shop now <span className="ud-arrow">→</span>
          </Link>
        </div>
      ) : (
        <div className="ud-wrap ud-split">
          <ul className="ud-lines">
            {items.map((item) => (
              <li key={`${item.slug}-${item.size}`} className="ud-line">
                <Link href={`/shop/${item.slug}`} className="ud-line-media" tabIndex={-1} aria-hidden>
                  <Image src={item.image} alt="" fill sizes="96px" />
                </Link>
                <div className="ud-line-body">
                  <Link href={`/shop/${item.slug}`} className="ud-line-name">
                    {item.name}
                  </Link>
                  <div className="ud-label">Size {item.size}</div>
                  <div className="ud-qty" role="group" aria-label={`Quantity of ${item.name}, size ${item.size}`}>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.slug, item.size, item.quantity - 1)}
                      aria-label="One less"
                    >
                      &minus;
                    </button>
                    <span aria-live="polite">{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => updateQuantity(item.slug, item.size, item.quantity + 1)}
                      aria-label="One more"
                    >
                      +
                    </button>
                  </div>
                </div>
                <div className="ud-line-end">
                  <span className="ud-line-price">{formatPrice(item.price * item.quantity)}</span>
                  <button type="button" className="ud-link ud-link-muted" onClick={() => removeItem(item.slug, item.size)}>
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <aside className="ud-sticky">
            <div className="ud-summary">
              <div className="ud-label ud-label-ink" style={{ marginBottom: 8 }}>
                Summary
              </div>
              <div className="ud-summary-row">
                <span>Subtotal</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <div className="ud-summary-row" style={{ color: "var(--muted)" }}>
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="ud-summary-row ud-summary-total">
                <span>Total</span>
                <span>{formatPrice(totalPrice)}</span>
              </div>
              <Link href="/checkout" className="ud-btn ud-btn-block" style={{ marginTop: 20 }}>
                Checkout <span className="ud-arrow">→</span>
              </Link>
            </div>
            <div style={{ marginTop: 18, textAlign: "center" }}>
              <Link href="/shop" className="ud-link ud-link-muted">
                Continue shopping
              </Link>
            </div>
          </aside>
        </div>
      )}
    </PageShell>
  );
}
