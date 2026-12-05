"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import SizeGuide from "@/components/SizeGuide";
import { useCart } from "@/lib/cart-context";
import { formatPrice, imagesFor, titleCase, type Product, type ProductImage } from "@/lib/products";
import { CONTACT_EMAIL } from "@/lib/socials";
import { DELIVERY_NOTE, DELIVERY_TIME, PAYMENT_NOTE, RETURNS_NOTE } from "@/lib/site";
import s from "./product.module.css";

// Splits off a leading style code if a name has one: "UD-01 UNDEFINED TEE" -> code
// "UD-01", short name "UNDEFINED TEE". "UNDEFINED TEE 001" has no code.
export function splitName(name: string) {
  const code = name.match(/^[A-Z]+-\d+/)?.[0] ?? "";
  return { code, shortName: code ? name.slice(code.length).trim() : name };
}

// A product's own page, in three columns: what it is on the left (breadcrumb, name,
// price, details), one big picture in the middle, and the choices on the right
// (colour, size, pre-order). On small screens: picture, name, choices, details.
// The colour is held by the page, so ?color= can set it.
export default function ProductShowcase({
  product,
  color,
  onColour,
}: {
  product: Product;
  color?: string;
  onColour: (name: string) => void;
}) {
  const [size, setSize] = useState<string | null>(null);
  const [status, setStatus] = useState<React.ReactNode>("");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const left = usePiecesLeft(Boolean(product.preorder));
  const soldOut = left === 0;
  const { addItem } = useCart();
  const router = useRouter();

  const imgs = imagesFor(product, color);
  const { shortName } = splitName(product.name);
  const name = titleCase(shortName);
  const isTee = product.category === "TEES";
  const openSizeGuide = () => setSizeGuideOpen(true);

  const buy = () => {
    if (!size) {
      setStatus("Choose a size first");
      return;
    }
    if (product.preorder) {
      const params = new URLSearchParams({ size, ...(color && { color }) });
      router.push(`/preorder/${product.slug}?${params}`);
      return;
    }
    addItem({ slug: product.slug, name: product.name, price: product.price, size, image: imgs[0].src });
    window.dispatchEvent(new CustomEvent("bag-item-added"));
    setStatus(
      <>
        Added — size {size}.
        <Link href="/cart" className={s.addedLink}>
          View bag
        </Link>
      </>
    );
  };

  return (
    <section className={s.product} aria-label={name}>
      {/* Left: what it is */}
      <div className={s.info}>
        <div className={s.head}>
          <nav className={s.crumbs} aria-label="Breadcrumb">
            <Link href="/shop">Shop</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{name}</span>
          </nav>
          <h1 className={s.productName}>{name}</h1>
          <div className={s.price}>{formatPrice(product.price)}</div>
          {isTee && <div className={s.fitLabel}>280GSM Interlocked Oversize Unisex Tee</div>}
        </div>

        <div className={s.details}>
          <details open>
            <summary>Details</summary>
            <p>{product.description}</p>
          </details>
          {isTee && (
            <details>
              <summary>Fit</summary>
              <ul>
                <li>Unisex: made to fit everyone</li>
                <li>Boxy, cropped body</li>
                <li>Dropped shoulders</li>
                <li>Ribbed crew neck</li>
              </ul>
            </details>
          )}
          <details>
            <summary>Delivery &amp; payment</summary>
            <p>
              {DELIVERY_NOTE}, and you pay in cash when it arrives.
              {product.preorder && product.preorderNote ? ` Pre-order: ${product.preorderNote.toLowerCase()}.` : ""}{" "}
              {DELIVERY_TIME}
            </p>
          </details>
          <details>
            <summary>Returns</summary>
            <p>
              {RETURNS_NOTE} <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            </p>
          </details>
          {isTee && (
            <button type="button" className={s.detailsRow} onClick={openSizeGuide}>
              Size guide
            </button>
          )}
        </div>
      </div>

      {/* Middle: the picture. Keyed by colour so a new colour starts on its first view. */}
      <Gallery key={color} images={imgs} />

      {/* Right: the choices */}
      <div className={s.buyPanel}>
        {product.preorder && (
          <p className={s.drop}>
            {dropLine(left)}
          </p>
        )}

        {product.colors && (
          <div className={s.option}>
            <div className={s.optionHead}>
              <span>Colour</span>
              <span className={s.optionValue}>{color && titleCase(color)}</span>
            </div>
            <div className={s.colours}>
              {product.colors.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  className={s.colour}
                  aria-pressed={c.name === color}
                  aria-label={titleCase(c.name)}
                  onClick={() => onColour(c.name)}
                >
                  <Image src={c.images[0].src} alt="" fill sizes="80px" />
                </button>
              ))}
            </div>
          </div>
        )}

        <div className={s.option}>
          <div className={s.optionHead}>
            <span>
              Size{size && <span className={s.optionValue}>: {size}</span>}
            </span>
          </div>
          <div className={s.sizes} role="group" aria-label="Size">
            {product.sizes.map((v) => (
              <button
                key={v}
                type="button"
                className={s.size}
                aria-pressed={v === size}
                onClick={() => {
                  setSize(v);
                  setStatus("");
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </div>

        {isTee && (
          <p className={s.fitNote}>
            Unisex, oversized fit. See the{" "}
            <button type="button" className={s.linkButton} onClick={openSizeGuide}>
              size guide
            </button>{" "}
            for measurements.
          </p>
        )}
        {product.preorder && product.preorderNote && <p className={s.dispatch}>Pre-order. {product.preorderNote}</p>}

        <button type="button" className={s.buy} onClick={buy} disabled={soldOut}>
          <span>{soldOut ? "Sold out" : product.preorder ? "Pre-order" : "Add to bag"}</span>
          <span>{formatPrice(product.price)}</span>
        </button>
        <div className={s.status} role="status">
          {status}
        </div>

        <ul className={s.facts}>
          <li>
            <TruckIcon />
            {DELIVERY_NOTE}
          </li>
          <li>
            <CashIcon />
            {PAYMENT_NOTE}
          </li>
          <li>
            <PinIcon />
            Made in Colombo, Sri Lanka
          </li>
        </ul>
      </div>

      <SizeGuide open={sizeGuideOpen} onClose={() => setSizeGuideOpen(false)} />
    </section>
  );
}

// "First drop · 27 pieces left", counting down live. Just "First drop" until the count
// arrives (or if it can't be fetched), so it never shows a number that isn't true.
function dropLine(left: number | null) {
  if (left === null) return "First drop";
  if (left === 0) return "First drop · Sold out";
  return `First drop · ${left} ${left === 1 ? "piece" : "pieces"} left`;
}

// Pieces of the drop still free, from /api/stock; null until known (or if the check
// fails, in which case the page behaves as in stock and the server has the final say)
function usePiecesLeft(enabled: boolean) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    fetch("/api/stock", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => live && typeof d?.left === "number" && setLeft(d.left))
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [enabled]);
  return left;
}

// One picture at a time on the mockups' grey, with a column of thumbnails when there
// is more than one view
function Gallery({ images }: { images: ProductImage[] }) {
  const [index, setIndex] = useState(0);
  const current = images[Math.min(index, images.length - 1)];

  return (
    <div className={s.gallery}>
      <div className={s.stage}>
        <Image
          src={current.src}
          alt={current.alt}
          fill
          sizes="(max-width: 900px) 100vw, 42vw"
          loading="eager"
          className={current.photo ? s.photo : undefined}
        />
      </div>
      {images.length > 1 && (
        <div className={s.thumbs} role="group" aria-label="Views">
          {images.map((img, i) => (
            <button
              key={img.src}
              type="button"
              className={s.thumb}
              aria-pressed={i === index}
              aria-label={`View ${i + 1} of ${images.length}`}
              onClick={() => setIndex(i)}
            >
              <Image src={img.src} alt="" fill sizes="72px" className={img.photo ? s.photo : undefined} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function PinIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.3" />
    </svg>
  );
}

function TruckIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7" />
      <circle cx="6.5" cy="17.5" r="1.8" />
      <circle cx="17" cy="17.5" r="1.8" />
    </svg>
  );
}

function CashIcon() {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5">
      <rect x="2.5" y="6.5" width="19" height="11" />
      <circle cx="12" cy="12" r="2.6" />
      <path d="M5.5 9.5v5M18.5 9.5v5" />
    </svg>
  );
}
