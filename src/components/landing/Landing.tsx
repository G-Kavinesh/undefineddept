"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SilkBackground from "@/components/SilkBackground";
import TeeLineup from "./TeeLineup";
import { instagramUrl, SOCIALS } from "@/lib/socials";
import { useProducts } from "@/lib/product-context";
import { PRELOADER_EXIT, preloaderActive } from "@/components/site/PreloaderRunner";
import s from "./landing.module.css";

// The home page after launch: one tee, sold like it matters. Hero, a statement,
// the tees side by side (each opens its product page), an Instagram link, then the footer
// with the email signup.


export default function Landing({ slug }: { slug: string }) {
  const { getProduct } = useProducts();
  const product = getProduct(slug);
  const pageRef = useReveal();
  const hero = useHeroEntrance();


  if (!product) return null;


  return (
    <div ref={pageRef}>
      <Header overlay hideLogoAtTop hideAtTop />

      <main id="main">
        {/* Hero: the giant chrome logo, centred on the moving grey silk from the links
            page. The heading is for screen readers and search engines only. */}
        <section
          className={`${s.hero} ${hero.ready ? s.heroReady : ""}`}
          aria-labelledby="hero-title"
          data-entrance=""
        >
          <h1 id="hero-title" className="sr-only">
            {product.name}
          </h1>
          {/* Shown straight away when JavaScript is off */}
          <noscript>
            <style>{`.${s.heroLogo}{opacity:1!important;transform:none!important}`}</style>
          </noscript>
          <SilkBackground contained />
          {/* The chrome logo, huge */}
          <div className={s.heroLogo} aria-hidden="true">
            <Image
              src="/images/udfdpt-chrome-hero-v2.webp"
              alt=""
              width={1862}
              height={716}
              sizes="(max-width: 640px) 66vw, 60vw"
              preload
              fetchPriority="high"
              onLoad={hero.logoLoaded}
              onError={hero.logoLoaded}
            />
          </div>
          <Link href="/shop" className={s.shopLink}>
            shop now
          </Link>
        </section>

        {/* Statement */}
        <section className={s.statement} aria-label="About">
          <div>
            <p className={`ud-display ${s.statementText} ${s.reveal}`}>
              Building a culture with <em>no boundaries.</em>
            </p>
            <p className={`${s.statementSub} ${s.reveal}`}>
              Everyday clothing made in Colombo, Sri Lanka.
            </p>
          </div>
        </section>

        <TeeLineup product={product} />

        {/* Instagram: a plain follow link until there are posts worth showing here */}
        {SOCIALS.instagram && (
          <section className={s.follow} aria-label="Instagram">
            <a href={instagramUrl()} target="_blank" rel="noopener noreferrer" className={s.followLink}>
              <span className={s.followLabel}>Follow on Instagram</span>
              <span className={`ud-display ${s.followHandle}`}>@{SOCIALS.instagram}</span>
            </a>
          </section>
        )}


      </main>

      <Footer />
    </div>
  );
}

// The hero waits until the logo is downloaded and decoded (Next calls onLoad after
// decoding), and on a first visit until the preloader starts lifting, then the logo
// settles in. If it is slow, it is shown anyway after HERO_TIMEOUT_MS rather than
// leaving the hero empty.
const HERO_TIMEOUT_MS = 5000;

function useHeroEntrance() {
  const [logo, setLogo] = useState(false);
  const [curtainUp, setCurtainUp] = useState(() => !preloaderActive());

  useEffect(() => {
    const t = setTimeout(() => {
      setLogo(true);
    }, HERO_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (curtainUp) return;
    const go = () => setCurtainUp(true);
    // The exit may already have begun by the time this runs
    if (document.documentElement.hasAttribute("data-pl-exit") || !preloaderActive()) {
      queueMicrotask(go);
      return;
    }
    window.addEventListener(PRELOADER_EXIT, go, { once: true });
    return () => window.removeEventListener(PRELOADER_EXIT, go);
  }, [curtainUp]);

  return {
    ready: logo && curtainUp,
    logoLoaded: useCallback(() => setLogo(true), []),
  };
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
