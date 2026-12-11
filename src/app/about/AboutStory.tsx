"use client";

import { useEffect, useRef, type ReactNode } from "react";
import s from "./about.module.css";

export default function AboutStory({ children }: { children: ReactNode }) {
  const storyRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const story = storyRef.current;
    if (!story || !("IntersectionObserver" in window)) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMotion.matches) return;

    const ease = getComputedStyle(story).getPropertyValue("--ease").trim() || "ease-out";
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;

          observer.unobserve(target);
          if (reduceMotion.matches) continue;

          target.animate(
            [
              { opacity: 0.65, translate: "0 12px" },
              { opacity: 1, translate: "0 0" },
            ],
            { duration: 480, easing: ease },
          );
        }
      },
      { rootMargin: "0px 0px -24px 0px" },
    );

    story.querySelectorAll(`.${s.chapterCopy} > p`).forEach((paragraph) => {
      observer.observe(paragraph);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <div ref={storyRef} className={`ud-wrap ${s.storyInner}`}>
      {children}
    </div>
  );
}
