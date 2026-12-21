"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { COMING_SOON, SITE_NAME } from "@/lib/site";
import { instagramUrl, tiktokUrl } from "@/lib/socials";
import { InstagramIcon, TikTokIcon } from "@/components/site/icons";
import s from "@/components/site/site.module.css";

// Until launch only the about page is open (see proxy.ts), so it is the only link
const MAIN_LINKS = COMING_SOON
  ? [{ href: "/about", label: "About" }]
  : [
      { href: "/shop", label: "Shop" },
      { href: "/about", label: "About" },
      { href: "/contact", label: "Contact" },
    ];

const SOCIAL_LINKS = [
  { href: instagramUrl(), label: "Instagram", Icon: InstagramIcon },
  { href: tiktokUrl(), label: "TikTok", Icon: TikTokIcon },
].filter(({ href }) => href);

export default function Header({ overlay = false }: { overlay?: boolean }) {
  const { totalItems } = useCart();
  const pathname = usePathname();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const drawerRef = useRef<HTMLDialogElement>(null);
  const closeAnimation = useRef<Animation | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const [menuMode, setMenuMode] = useState<"native" | "fallback" | null>(null);
  const menuOpen = menuMode !== null;
  const [bumping, setBumping] = useState(false);

  const resetMenu = useCallback(() => {
    const drawer = drawerRef.current;
    closeAnimation.current?.cancel();
    closeAnimation.current = null;
    drawer?.removeAttribute("data-closing");
    if (typeof drawer?.close === "function") drawer.close();
    else if (drawer?.hasAttribute("open")) {
      drawer.removeAttribute("open");
      toggleRef.current?.focus();
    }
    setMenuMode(null);
  }, []);

  const closeMenu = () => {
    const drawer = drawerRef.current;
    if (!drawer?.hasAttribute("open") || drawer.hasAttribute("data-closing")) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || typeof drawer.animate !== "function") {
      resetMenu();
      return;
    }

    const transform = getComputedStyle(drawer).transform;
    drawer.setAttribute("data-closing", "");
    const animation = drawer.animate(
      [{ transform }, { transform: "translateX(-100%)" }],
      { duration: 280, easing: "cubic-bezier(0.4, 0, 0.2, 1)", fill: "forwards" },
    );
    closeAnimation.current = animation;
    void animation.finished.then(resetMenu, () => {});
  };

  const openMenu = () => {
    const drawer = drawerRef.current;
    if (!drawer || drawer.hasAttribute("open")) return;

    if (typeof drawer.showModal === "function") {
      drawer.showModal();
      setMenuMode("native");
    } else {
      drawer.setAttribute("open", "");
      drawer.querySelector("button")?.focus();
      setMenuMode("fallback");
    }
  };

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 760px)");
    const closeOnDesktop = () => {
      if (!mobile.matches) resetMenu();
    };
    window.addEventListener("resize", closeOnDesktop);
    return () => window.removeEventListener("resize", closeOnDesktop);
  }, [resetMenu]);

  useEffect(() => {
    const frame = requestAnimationFrame(resetMenu);
    return () => cancelAnimationFrame(frame);
  }, [pathname, resetMenu]);

  useEffect(() => {
    if (!menuOpen) return;

    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    return () => { root.style.overflow = previous; };
  }, [menuOpen]);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const onAdded = () => {
      setBumping(true);
      clearTimeout(timeout);
      timeout = setTimeout(() => setBumping(false), 500);
    };
    window.addEventListener("bag-item-added", onAdded);
    return () => {
      window.removeEventListener("bag-item-added", onAdded);
      clearTimeout(timeout);
    };
  }, []);

  const navLinks = MAIN_LINKS.map(({ href, label }) => (
    <Link
      key={href}
      href={href}
      aria-current={pathname === href || pathname.startsWith(href + "/") ? "page" : undefined}
      onNavigate={resetMenu}
    >
      {label}
    </Link>
  ));
  const bagLabel = `Bag (${totalItems})`;

  return (
    <>
      <a href="#main" className="sr-skip">
        Skip to content
      </a>

      <header className={`${s.header} ${overlay ? s.overlay : s.solid} ${scrolled ? s.dark : ""}`}>
        <nav className={s.nav} aria-label="Main">
          {navLinks}
        </nav>
        <button
          type="button"
          ref={toggleRef}
          className={s.menuToggle}
          aria-controls="site-menu"
          aria-expanded={menuOpen}
          onClick={openMenu}
        >
          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
            <path d="M3 8h18M3 16h18" />
          </svg>
          Menu
        </button>

        <Link href="/" className={s.logo} aria-label={`${SITE_NAME} home`}>
          <Image
            src="/images/udfdpt-chrome-header-v2.webp"
            alt=""
            width={560}
            height={215}
            loading="eager"
            fetchPriority="high"
          />
        </Link>

        <div className={s.navRight}>
          {SOCIAL_LINKS.map(({ href, label }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer" className={s.social}>
              {label}
            </a>
          ))}
          {!COMING_SOON && (
            <Link href="/cart" className={bumping ? s.bump : ""} aria-current={pathname === "/cart" ? "page" : undefined}>
              {bagLabel}
            </Link>
          )}
        </div>
      </header>

      <dialog
        role="dialog"
        aria-modal="true"
        ref={drawerRef}
        id="site-menu"
        className={s.drawer}
        aria-labelledby="site-menu-title"
        onClose={() => setMenuMode(null)}
        onCancel={(event) => {
          event.preventDefault();
          closeMenu();
        }}
        onKeyDown={(event) => {
          if (typeof event.currentTarget.showModal === "function") return;
          if (event.key === "Escape") closeMenu();
          if (event.key !== "Tab") return;

          const controls = event.currentTarget.querySelectorAll<HTMLElement>("button, a[href]");
          const first = controls[0];
          const last = controls[controls.length - 1];
          const atEdge = event.shiftKey ? event.target === first : event.target === last;
          if (atEdge) {
            event.preventDefault();
            (event.shiftKey ? last : first)?.focus();
          }
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeMenu();
        }}
      >
        <div className={s.drawerInner}>
          <div className={s.drawerTop}>
            <h2 id="site-menu-title">Menu</h2>
            <button type="button" className={s.drawerClose} aria-label="Close menu" onClick={closeMenu}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <path d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </div>
          <nav className={s.drawerNav} aria-label="Main">
            {navLinks}
            {!COMING_SOON && (
              <Link href="/cart" aria-current={pathname === "/cart" ? "page" : undefined} onNavigate={resetMenu}>
                {bagLabel}
              </Link>
            )}
          </nav>
          {SOCIAL_LINKS.length > 0 && (
            <div className={s.drawerSocials}>
              {SOCIAL_LINKS.map(({ href, label, Icon }) => (
                <a key={href} href={href} target="_blank" rel="noopener noreferrer">
                  <Icon size={17} /> {label}
                </a>
              ))}
            </div>
          )}
        </div>
      </dialog>
      {menuMode === "fallback" && (
        <div className={s.drawerBackdrop} aria-hidden="true" onClick={closeMenu} />
      )}
    </>
  );
}
