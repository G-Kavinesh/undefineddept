"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AsciiBackground from "@/components/AsciiBackground";
import TeeLineup from "./TeeLineup";
import { useProducts } from "@/lib/product-context";
import s from "./landing.module.css";

// The home page after launch: one tee, sold like it matters. Hero, a statement,
// the tees side by side (each opens its product page), then the footer
// with the email signup.


export default function Landing({ slug }: { slug: string }) {
  const { getProduct } = useProducts();
  const product = getProduct(slug);
  const pageRef = useReveal();
  const heroRef = useRef<HTMLElement>(null);

  if (!product) return null;


  return (
    <div ref={pageRef}>
      <Header overlay />

      <main id="main">
        {/* Hero and statement share one background, so they read as a single
            section with no edge between them: the two models drawn in flickering
            binary, standing at the bottom of the hero. */}
        <div className={s.stage}>
          <AsciiBackground src="/images/hero-ud-01-duo.webp" fitRef={heroRef} />
          {/* Hero: the binary models, with a way into the shop. The heading is for
              screen readers and search engines only. */}
          <section ref={heroRef} className={s.hero} aria-labelledby="hero-title">
            <h1 id="hero-title" className="sr-only">
              {product.name}
            </h1>
            <Link href="/shop" className={s.shopLink}>
              <span>Shop Now</span>
            </Link>
          </section>

          {/* Statement */}
          <section className={s.statement} aria-label="About">
            <div className={s.statementInner}>
              <p className={`ud-display ${s.statementText} ${s.reveal}`}>
                Building a culture with <em>no boundaries.</em>
              </p>
              <p className={`${s.statementSub} ${s.reveal}`}>
                Everyday clothing made in Colombo, Sri Lanka.
              </p>
            </div>
          </section>
        </div>

        <TeeLineup product={product} />
      </main>

      <Footer />
    </div>
  );
}

// Fades sections in as they scroll into view. Sections are only hidden once this has
// run (the "ready" class), so without JavaScript everything simply shows.
function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    root.classList.add(s.ready);
    const items = root.querySelectorAll<HTMLElement>(`.${s.reveal}`);
    if (!("IntersectionObserver" in window)) {
      items.forEach((el) => el.classList.add(s.revealed));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add(s.revealed);
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px" }
    );
    items.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);
  return ref;
}
