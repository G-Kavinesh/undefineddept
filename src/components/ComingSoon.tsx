"use client";

import { useRef } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import AsciiTeaser from "@/components/AsciiTeaser";
import s from "./coming-soon.module.css";

// The home page while COMING_SOON (lib/site.ts) is on: "COMING SOON" in the launch
// hero's flickering binary, with a band drifting up and down that gives a glimpse
// of the models, and a way into the about page, the only other page open until launch.

const HEADLINE = "COMING SOON";

export default function ComingSoon() {
  const fitRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <Header overlay />

      <main id="main" className={s.stage}>
        <AsciiTeaser src="/images/hero-ud-01-duo.webp" text={HEADLINE} fitRef={fitRef} />
        {/* The area the lettering and the models are fitted into */}
        <div ref={fitRef} className={s.fit} />

        <div className={s.copy}>
          <h1 className="sr-only">Coming soon</h1>
          <p className={s.sub}>Everyday clothing made in Colombo, Sri Lanka.</p>
          <Link href="/about" className={s.aboutLink}>
            <span>About us</span>
          </Link>
        </div>
      </main>
    </>
  );
}
