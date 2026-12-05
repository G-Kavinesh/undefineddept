import Image from "next/image";
import Link from "next/link";
import { titleCase, type Product } from "@/lib/products";
import { splitName } from "@/components/product/ProductShowcase";
import s from "./lineup.module.css";

// The home page's shop: just the tees, side by side on the mockups' grey, from the
// back, each with its colour and name underneath. No prices, buttons or hover
// effects; clicking a tee opens the product page in that colour, where the details are.
export default function TeeLineup({ product }: { product: Product }) {
  const colours = product.colors ?? [];
  const name = titleCase(splitName(product.name).shortName);

  return (
    <section
      id="tees"
      className={s.rail}
      aria-label="The tees"
      style={{ "--n": colours.length } as React.CSSProperties}
    >
      {colours.map((c) => {
        const back = c.images[0];
        return (
          <Link
            key={c.name}
            href={`/shop/${product.slug}?color=${encodeURIComponent(c.name)}`}
            className={s.tee}
          >
            <span className={s.media}>
              <Image src={back.src} alt="" fill sizes="(max-width: 640px) 78vw, 33vw" />
            </span>
            <span className={s.caption}>
              <span className={s.colour}>{titleCase(c.name)}</span>
              <span className={s.name}>{name}</span>
            </span>
          </Link>
        );
      })}
    </section>
  );
}
