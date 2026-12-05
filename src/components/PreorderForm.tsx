"use client";

import { useState, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import PageShell, { PageHead } from "@/components/site/PageShell";
import { useProducts } from "@/lib/product-context";
import { formatPrice, imagesFor, titleCase } from "@/lib/products";
import { splitName } from "@/components/product/ProductShowcase";
import { placePreorder } from "@/lib/preorders";
import { BotTrap } from "@/components/SignupFields";
import { DELIVERY_ELSEWHERE, DELIVERY_NOTE } from "@/lib/site";

export default function PreorderForm({ slug }: { slug: string }) {
  const { getProduct } = useProducts();
  const product = getProduct(slug);
  const searchParams = useSearchParams();
  const size = searchParams.get("size") || "";
  const color = searchParams.get("color") || undefined;
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [trap, setTrap] = useState("");

  if (!product) {
    return (
      <PageShell>
        <PageHead label="(Pre-order)" title="Not found" intro="This piece doesn't exist, or it's no longer available to pre-order." />
        <div className="ud-wrap" style={{ paddingTop: 48, paddingBottom: 112 }}>
          <Link href="/shop" className="ud-btn">
            Back to shop <span className="ud-arrow">→</span>
          </Link>
        </div>
      </PageShell>
    );
  }

  // An old link can ask for a size that's no longer made: send them back to choose
  if (!product.sizes.includes(size)) {
    const productPage = `/shop/${product.slug}${color ? `?color=${encodeURIComponent(color)}` : ""}`;
    return (
      <PageShell>
        <PageHead
          label="(Pre-order)"
          title="Choose a size"
          intro={`This piece comes in ${product.sizes.join(", ")}. Pick your size on the product page to pre-order.`}
        />
        <div className="ud-wrap" style={{ paddingTop: 48, paddingBottom: 112 }}>
          <Link href={productPage} className="ud-btn">
            Choose a size <span className="ud-arrow">→</span>
          </Link>
        </div>
      </PageShell>
    );
  }

  const image = imagesFor(product, color)[0];

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    const data = new FormData(e.currentTarget);

    const result = await placePreorder(
      {
        productSlug: product.slug,
        color,
        size,
        firstName: data.get("firstName") as string,
        lastName: data.get("lastName") as string,
        email: data.get("email") as string,
        phone: data.get("phone") as string,
        address: data.get("address") as string,
        city: data.get("city") as string,
        postalCode: data.get("postalCode") as string,
      },
      trap
    );

    if (result.ok) {
      router.push(`/preorder/success?id=${result.id}`);
      return;
    }
    setError(result.error);
    setSubmitting(false);
  };

  const { code, shortName } = splitName(product.name);
  const back = `/shop/${product.slug}${color ? `?color=${encodeURIComponent(color)}` : ""}`;

  return (
    <PageShell>
      <PageHead
        label={code ? `(Pre-order) ${code}` : "(Pre-order)"}
        title="Pre-order"
        intro="Reserve yours now and pay in cash when it arrives. We'll call or email to confirm your order before it ships."
      />

      <form onSubmit={handleSubmit} className="ud-wrap ud-split">
        <div className="ud-form">
          <BotTrap value={trap} onChange={setTrap} />

          <div className="ud-form-head">
            <span>(01) Your details</span>
          </div>
          <div className="ud-row-2">
            <div className="ud-field">
              <label htmlFor="po-first">First name</label>
              <input id="po-first" type="text" name="firstName" autoComplete="given-name" required className="ud-input" />
            </div>
            <div className="ud-field">
              <label htmlFor="po-last">Last name</label>
              <input id="po-last" type="text" name="lastName" autoComplete="family-name" required className="ud-input" />
            </div>
          </div>
          <div className="ud-row-2">
            <div className="ud-field">
              <label htmlFor="po-email">Email</label>
              <input id="po-email" type="email" name="email" autoComplete="email" required className="ud-input" placeholder="you@email.com" />
            </div>
            <div className="ud-field">
              <label htmlFor="po-phone">Phone</label>
              <input
                id="po-phone"
                type="tel"
                name="phone"
                autoComplete="tel"
                inputMode="tel"
                required
                className="ud-input"
                placeholder="07X XXX XXXX"
                aria-describedby="po-phone-note"
              />
              <span id="po-phone-note" className="ud-field-note">
                We&apos;ll call this number to confirm your order and arrange delivery.
              </span>
            </div>
          </div>

          <div className="ud-form-head">
            <span>(02) Delivery address</span>
          </div>
          <div className="ud-field">
            <label htmlFor="po-address">Address</label>
            <input id="po-address" type="text" name="address" autoComplete="street-address" required className="ud-input" />
          </div>
          <div className="ud-row-2">
            <div className="ud-field">
              <label htmlFor="po-city">City</label>
              <input id="po-city" type="text" name="city" autoComplete="address-level2" required className="ud-input" />
            </div>
            <div className="ud-field">
              <label htmlFor="po-postal">Postal code</label>
              <input id="po-postal" type="text" name="postalCode" autoComplete="postal-code" required className="ud-input" />
            </div>
          </div>

          <div className="ud-form-head">
            <span>(03) Payment</span>
          </div>
          <div className="ud-choice">Cash on delivery — {formatPrice(product.price)}</div>
          <p className="ud-field-note" style={{ marginTop: 10 }}>
            Pay the courier in cash when your order arrives. {DELIVERY_NOTE}. {DELIVERY_ELSEWHERE}
          </p>
        </div>

        <aside className="ud-sticky">
          <div className="ud-summary">
            <div style={{ display: "grid", gridTemplateColumns: "112px 1fr", gap: 18 }}>
              <div className="ud-line-media" style={{ width: 112 }}>
                <Image src={image.src} alt={image.alt} fill sizes="112px" />
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                {code && <span className="ud-label">{code}</span>}
                <span className="ud-display" style={{ fontSize: 22 }}>{titleCase(shortName)}</span>
                {color && <span className="ud-label ud-label-ink" style={{ marginTop: 6 }}>Colour — {color}</span>}
                <span className="ud-label ud-label-ink">Size — {size}</span>
                <Link href={back} className="ud-link ud-link-muted" style={{ marginTop: 8, alignSelf: "flex-start" }}>
                  Change
                </Link>
              </div>
            </div>
            <div className="ud-summary-row" style={{ marginTop: 18, color: "var(--muted)" }}>
              <span>Delivery in Colombo &amp; suburbs</span>
              <span>Free</span>
            </div>
            <div className="ud-summary-row ud-summary-total">
              <span>Total</span>
              <span>{formatPrice(product.price)}</span>
            </div>
            {product.preorderNote && <div className="ud-label" style={{ marginTop: 10 }}>{product.preorderNote}</div>}
            <div className="ud-label" style={{ marginTop: 6 }}>Cash on delivery · All sales final</div>
            <button type="submit" disabled={submitting} className="ud-btn ud-btn-block" style={{ marginTop: 20 }}>
              {submitting ? "Placing pre-order…" : "Confirm pre-order"} {!submitting && <span className="ud-arrow">→</span>}
            </button>
            {error && (
              <div role="alert" style={{ marginTop: 12, fontSize: 12, color: "var(--accent)" }}>
                {error}
              </div>
            )}
          </div>
        </aside>
      </form>
    </PageShell>
  );
}
