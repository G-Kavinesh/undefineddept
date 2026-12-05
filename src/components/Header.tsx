"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { SITE_NAME } from "@/lib/site";
import { instagramUrl, tiktokUrl } from "@/lib/socials";
import { InstagramIcon, TikTokIcon } from "@/components/site/icons";
import s from "@/components/site/site.module.css";

const TICKER = [
  "Pre-order now open",
  "First drop · 30 pieces only",
  "Undefined Tee 001",
  "Made in Colombo, Sri Lanka",
  "Free delivery in Colombo & suburbs",
  "Cash on delivery",
];

// The top of every page: the moving announcement bar, then the header with the
// chrome logo. On the home page (`overlay`) the header floats over the hero and
// only fills in once the page scrolls; everywhere else it's solid from the start.
// On every page it turns black with light text once the page has scrolled.
// With `hideLogoAtTop` the logo waits until then too, because the hero shows it.
export default function Header({
  overlay = false,
  hideLogoAtTop = false,
}: {
  overlay?: boolean;
  hideLogoAtTop?: boolean;
}) {
  const { totalItems } = useCart();
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [bumping, setBumping] = useState(false);

  // Once the page scrolls the header turns black, on every page
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // The bag count gives a small hop when something is added
  useEffect(() => {
    const onAdded = () => {
      setBumping(true);
      setTimeout(() => setBumping(false), 500);
    };
    window.addEventListener("bag-item-added", onAdded);
    return () => window.removeEventListener("bag-item-added", onAdded);
  }, []);

  const solid = !overlay || scrolled;

  return (
    <>
      <a href="#main" className="sr-skip">
        Skip to content
      </a>

      <div className={s.bar} aria-label="Announcements">
        <div className={s.barTrack}>
          {[0, 1].map((copy) =>
            [...TICKER, ...TICKER].map((t, i) => (
              <span key={`${copy}-${i}`} aria-hidden={copy === 1 || i >= TICKER.length}>
                {t}
              </span>
            ))
          )}
        </div>
      </div>

      <header className={`${s.header} ${overlay ? s.overlay : ""} ${solid ? s.solid : ""} ${scrolled ? s.dark : ""}`}>
        <nav className={s.nav} aria-label="Main">
          <Link href="/shop" aria-current={pathname.startsWith("/shop") ? "page" : undefined}>
            Shop
          </Link>
          <Link href="/contact" aria-current={pathname === "/contact" ? "page" : undefined}>
            Contact
          </Link>
        </nav>

        <Link
          href="/"
          className={`${s.logo} ${hideLogoAtTop && !solid ? s.logoHidden : ""}`}
          aria-label={`${SITE_NAME} home`}
        >
          {/* The chrome logo at a web size (the full file is for print and share images) */}
          {/* When the hero carries the logo, this one isn't needed until scrolling, so it
              doesn't compete with the hero pictures */}
          <Image
            src="/images/udfdpt-chrome-header-v2.webp"
            alt=""
            width={560}
            height={215}
            loading="eager"
            fetchPriority={hideLogoAtTop ? "low" : "high"}
          />
        </Link>

        <div className={s.navRight}>
          {/* Words on desktop, icons on phones where there isn't room for both */}
          {instagramUrl() && (
            <a href={instagramUrl()} target="_blank" rel="noopener noreferrer" className={s.social} aria-label="Instagram">
              <span className={s.socialWord}>Instagram</span>
              <InstagramIcon size={18} />
            </a>
          )}
          {tiktokUrl() && (
            <a href={tiktokUrl()} target="_blank" rel="noopener noreferrer" className={s.social} aria-label="TikTok">
              <span className={s.socialWord}>TikTok</span>
              <TikTokIcon size={18} />
            </a>
          )}
          <Link href="/cart" className={bumping ? s.bump : ""} aria-current={pathname === "/cart" ? "page" : undefined}>
            Bag ({totalItems})
          </Link>
        </div>
      </header>
    </>
  );
}
