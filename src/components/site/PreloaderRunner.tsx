"use client";

import { useEffect } from "react";

// Drives the preloader rendered by <Preloader>. Nothing happens unless the inline
// script turned it on (html.pl-on). The intro runs for at least INTRO_MS and until
// the page has loaded (capped at MAX_WAIT_MS), then the curtains lift. The page is
// usable the moment the exit starts.

export const PRELOADER_DONE = "ud-preloader-done";
// Fired when the curtains start to lift (html also gets data-pl-exit)
export const PRELOADER_EXIT = "ud-preloader-exit";

const INTRO_MS = 3100;
const MAX_WAIT_MS = 7000;

const EASE = {
  out: "cubic-bezier(.22,1,.36,1)",
  draw: "cubic-bezier(.65,0,.35,1)",
  wipe: "cubic-bezier(.7,0,.2,1)",
  curtain: "cubic-bezier(.76,0,.24,1)",
};

export function preloaderActive() {
  return typeof document !== "undefined" && document.documentElement.classList.contains("pl-on");
}

export default function PreloaderRunner() {
  useEffect(() => {
    const root = document.documentElement;
    const pre = document.getElementById("preloader");
    if (!pre || !root.classList.contains("pl-on")) return;
    root.setAttribute("data-pl-run", "");

    let cancelled = false;
    let raf = 0;
    const timers: number[] = [];
    const anims: Animation[] = [];
    const q = (sel: string) => pre.querySelector<HTMLElement | SVGElement>(sel);
    const anim = (el: Element | null, kf: Keyframe[], opts: KeyframeAnimationOptions) => {
      if (!el) return null;
      const a = el.animate(kf, { fill: "both", ...opts });
      anims.push(a);
      return a;
    };
    const wait = (ms: number) => new Promise<void>((r) => timers.push(window.setTimeout(r, ms)));
    const pageLoaded = new Promise<void>((r) =>
      document.readyState === "complete" ? r() : window.addEventListener("load", () => r(), { once: true })
    );

    // Everything behind the preloader is out of reach while it covers the page
    const behind = [...document.body.children].filter(
      (el): el is HTMLElement => el !== pre && el instanceof HTMLElement && el.tagName !== "SCRIPT"
    );
    const setLoading = (on: boolean) => {
      root.classList.toggle("pl-lock", on);
      behind.forEach((el) => (el.inert = on));
    };

    const bar = q(".pl-bar i");
    const count = q(".pl-count");
    const status = q("#pl-status");

    // Bar and counter from one clock so they never drift apart
    const progress = (ms: number) => {
      const t0 = performance.now();
      const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
      const tick = (now: number) => {
        const t = Math.min((now - t0) / ms, 1);
        const p = ease(t);
        if (bar) bar.style.transform = `scaleX(${p})`;
        if (count) count.textContent = String(Math.round(p * 100)).padStart(3, "0");
        if (t < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };

    const startExit = () => {
      root.setAttribute("data-pl-exit", "");
      window.dispatchEvent(new CustomEvent(PRELOADER_EXIT));
    };

    const finish = () => {
      root.classList.remove("pl-on", "pl-lock");
      root.removeAttribute("data-pl-run");
      root.removeAttribute("data-pl-exit");
      window.dispatchEvent(new CustomEvent(PRELOADER_DONE));
    };

    const exit = () => {
      pre.classList.add("is-exiting");
      setLoading(false);
      if (status) status.textContent = "Loaded";
      startExit();

      anim(q(".pl-stage"), [
        { opacity: 1, transform: "translateY(0)" },
        { opacity: 0, transform: "translateY(-28px)" },
      ], { duration: 420, easing: "cubic-bezier(.4,0,1,1)" });
      const lift = [{ clipPath: "inset(0 0 0% 0)" }, { clipPath: "inset(0 0 100% 0)" }];
      anim(q(".pl-curtain--front"), lift, { delay: 60, duration: 560, easing: EASE.curtain });
      const last = anim(q(".pl-curtain--back"), lift, { delay: 150, duration: 560, easing: EASE.curtain });

      // The top of the page rises into place as the curtains clear, unless it has
      // its own entrance (data-entrance). No fill after the end, so the section is
      // left without a transform.
      const first = document.querySelector("#main")?.firstElementChild;
      if (!first?.hasAttribute("data-entrance")) first?.animate(
        [{ transform: "translateY(36px)", opacity: 0.4 }, { transform: "none", opacity: 1 }],
        { delay: 140, duration: 900, easing: EASE.out, fill: "backwards" }
      );

      last?.finished.then(() => !cancelled && finish()).catch(() => {});
    };

    const play = async () => {
      setLoading(true);
      progress(INTRO_MS);

      // 1 · the mark settles in
      anim(q(".pl-logo"), [
        { opacity: 0, transform: "scale(.94)" },
        { opacity: 1, transform: "scale(1)" },
      ], { duration: 1200, easing: EASE.out });

      // 2 · outlines draw: body first, the counters trail it, the full stop last
      pre.querySelectorAll<SVGPathElement>(".pl-stroke").forEach((p, i) => {
        const part = p.dataset.part;
        const timing =
          part === "body"
            ? { delay: 100, duration: 1600 }
            : part === "dot"
              ? { delay: 1200, duration: 450 }
              : { delay: 500 + i * 120, duration: 900 };
        anim(p, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { ...timing, easing: EASE.draw });
      });

      // 3 · white floods in behind a slanted edge that follows the script's italic
      anim(q(".pl-fill"), [
        { clipPath: "polygon(0 0, 0% 0, -13% 100%, 0 100%)" },
        { clipPath: "polygon(0 0, 113% 0, 100% 100%, 0 100%)" },
      ], { delay: 1300, duration: 1000, easing: EASE.wipe });
      anim(q(".pl-strokes"), [{ opacity: 1 }, { opacity: 0 }], { delay: 1900, duration: 600, easing: "linear" });

      // 4 · the full stop lands
      anim(q(".pl-dot-fill"), [
        { transform: "scale(0)", easing: "cubic-bezier(.3,0,.2,1)" },
        { transform: "scale(1.18)", offset: 0.6, easing: "cubic-bezier(.4,0,.2,1)" },
        { transform: "scale(1)" },
      ], { delay: 2300, duration: 480 });

      // 5 · a soft glow settles around the finished mark
      anim(q(".pl-logo"), [
        { filter: "drop-shadow(0 0 0px rgba(255,255,255,0))" },
        { filter: "drop-shadow(0 0 18px rgba(255,255,255,.22))" },
      ], { delay: 2400, duration: 800, easing: EASE.out });

      await Promise.all([wait(INTRO_MS), Promise.race([pageLoaded, wait(MAX_WAIT_MS)])]);
      if (!cancelled) exit();
    };

    play().catch(() => {
      setLoading(false);
      startExit();
      finish();
    });

    return () => {
      // Only reached in development (Strict Mode) or if the layout unmounts:
      // put everything back so a second run starts clean.
      cancelled = true;
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
      anims.forEach((a) => a.cancel());
      pre.classList.remove("is-exiting");
      behind.forEach((el) => (el.inert = false));
    };
  }, []);

  return null;
}
