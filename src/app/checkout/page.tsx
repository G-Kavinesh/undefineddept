"use client";

import { useState, FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import PageShell, { PageHead } from "@/components/site/PageShell";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/products";

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);

    setTimeout(() => {
      clearCart();
      router.push("/checkout/success");
    }, 1500);
  };

  if (items.length === 0) {
    return (
      <PageShell>
        <PageHead label="(Checkout)" title="Checkout" />
        <div className="ud-wrap" style={{ paddingTop: 64, paddingBottom: 112 }}>
          <p style={{ margin: "0 0 28px", fontSize: 14, color: "var(--muted)" }}>Your bag is empty, so there&apos;s nothing to check out.</p>
          <Link href="/shop" className="ud-btn">
            Shop now <span className="ud-arrow">→</span>
          </Link>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <PageHead label="(Checkout)" title="Checkout" />

      <form onSubmit={handleSubmit} className="ud-wrap ud-split">
        <div className="ud-form">
          <div className="ud-form-head">
            <span>(01) Contact</span>
          </div>
          <div className="ud-row-2">
            <div className="ud-field">
              <label htmlFor="co-email">Email</label>
              <input id="co-email" type="email" name="email" autoComplete="email" required className="ud-input" placeholder="you@email.com" />
            </div>
            <div className="ud-field">
              <label htmlFor="co-phone">Phone</label>
              <input id="co-phone" type="tel" name="phone" autoComplete="tel" required className="ud-input" placeholder="+94 7X XXX XXXX" />
            </div>
          </div>

          <div className="ud-form-head">
            <span>(02) Shipping address</span>
          </div>
          <div className="ud-row-2">
            <div className="ud-field">
              <label htmlFor="co-first">First name</label>
              <input id="co-first" type="text" name="firstName" autoComplete="given-name" required className="ud-input" />
            </div>
            <div className="ud-field">
              <label htmlFor="co-last">Last name</label>
              <input id="co-last" type="text" name="lastName" autoComplete="family-name" required className="ud-input" />
            </div>
          </div>
          <div className="ud-field">
            <label htmlFor="co-address">Address</label>
            <input id="co-address" type="text" name="address" autoComplete="street-address" required className="ud-input" />
          </div>
          <div className="ud-row-2">
            <div className="ud-field">
              <label htmlFor="co-city">City</label>
              <input id="co-city" type="text" name="city" autoComplete="address-level2" required className="ud-input" />
            </div>
            <div className="ud-field">
              <label htmlFor="co-postal">Postal code</label>
              <input id="co-postal" type="text" name="postalCode" autoComplete="postal-code" required className="ud-input" />
            </div>
          </div>

          <div className="ud-form-head">
            <span>(03) Payment</span>
          </div>
          <div className="ud-choice">Cash on delivery</div>
        </div>

        <aside className="ud-sticky">
          <div className="ud-summary">
            <div className="ud-label ud-label-ink" style={{ marginBottom: 12 }}>
              Order summary
            </div>
            <ul className="ud-lines" style={{ borderTop: 0 }}>
              {items.map((item) => (
                <li key={`${item.slug}-${item.size}`} className="ud-line" style={{ gridTemplateColumns: "56px 1fr auto", padding: "12px 0" }}>
                  <span className="ud-line-media" style={{ width: 56 }}>
                    <Image src={item.image} alt="" fill sizes="56px" />
                  </span>
                  <span className="ud-line-body">
                    <span className="ud-line-name">{item.name}</span>
                    <span className="ud-label">
                      Size {item.size} × {item.quantity}
                    </span>
                  </span>
                  <span className="ud-line-price">{formatPrice(item.price * item.quantity)}</span>
                </li>
              ))}
            </ul>
            <div className="ud-summary-row" style={{ color: "var(--muted)", marginTop: 8 }}>
              <span>Shipping</span>
              <span>Free</span>
            </div>
            <div className="ud-summary-row ud-summary-total">
              <span>Total</span>
              <span>{formatPrice(totalPrice)}</span>
            </div>
            <button type="submit" disabled={submitting} className="ud-btn ud-btn-block" style={{ marginTop: 20 }}>
              {submitting ? "Placing order…" : "Place order"} {!submitting && <span className="ud-arrow">→</span>}
            </button>
          </div>
        </aside>
      </form>
    </PageShell>
  );
}
