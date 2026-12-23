"use client";

import { useRef } from "react";
import { instagramUrl, tiktokUrl } from "@/lib/socials";
import AsciiTeaser from "@/components/AsciiTeaser";
import s from "./coming-soon.module.css";

// The home page while COMING_SOON (lib/site.ts) is on: "COMING SOON" in the launch
// hero's flickering binary, with a band drifting up and down that gives a glimpse
// of the models. No header and no other links: just Instagram and TikTok, centred at
// the top.

const HEADLINE = "COMING SOON";

const SOCIAL_LINKS = [
  { href: instagramUrl(), label: "Instagram" },
  { href: tiktokUrl(), label: "TikTok" },
].filter(({ href }) => href);

export default function ComingSoon() {
  const fitRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <main id="main" className={s.stage}>
        <nav className={s.socials} aria-label="Follow us">
          {SOCIAL_LINKS.map(({ href, label }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer">
              {label}
            </a>
          ))}
        </nav>

        <AsciiTeaser src="/images/hero-ud-01-duo.webp" text={HEADLINE} fitRef={fitRef} />
        {/* The area the lettering and the models are fitted into */}
        <div ref={fitRef} className={s.fit} />

        <div className={s.copy}>
          <h1 className="sr-only">Coming soon</h1>
          <p className={s.sub}>Everyday clothing made in Colombo, Sri Lanka.</p>
        </div>
      </main>
    </>
  );
}
