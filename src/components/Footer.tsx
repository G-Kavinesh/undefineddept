"use client";

import { useState } from "react";
import Link from "next/link";
import { BotTrap, SignupError } from "@/components/SignupFields";
import { addSubscriber, type SignupResult } from "@/lib/subscribers";
import { COMING_SOON, SITE_NAME } from "@/lib/site";
import { CONTACT_EMAIL, instagramUrl, tiktokUrl } from "@/lib/socials";
import s from "@/components/site/site.module.css";

// The bottom of every page: email signup on the left and the shop, follow and help
// lists on the right, a line with the place and copyright, then the wordmark.

// The one tee, by colour (the product page reads ?color=)
const SHOP_LINKS = [
  { href: "/shop", label: "Shop all" },
  { href: "/shop/ud-01-undefined-tee?color=BEIGE", label: "Beige" },
  { href: "/shop/ud-01-undefined-tee?color=BLACK", label: "Black" },
  { href: "/shop/ud-01-undefined-tee?color=WHITE", label: "White" },
  { href: "/cart", label: "Bag" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [trap, setTrap] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState<"new" | "already" | null>(null);
  const [failure, setFailure] = useState<Extract<SignupResult, { ok: false }> | null>(null);

  const submit = async (value: string, keep = false) => {
    if (!value.trim() || sending) return;
    setSending(true);
    setFailure(null);
    const result = await addSubscriber(value, trap, keep);
    setSending(false);
    if (!result.ok) return setFailure(result);
    setDone(result.already ? "already" : "new");
  };

  return (
    <footer className={s.footer}>
      <div className={s.footerTop}>
        <div>
          <h2 className={s.footerTitle}>Get updates by email</h2>
          {done ? (
            <div className={s.signupNote} role="status">
              {done === "already" ? "You're already signed up." : "You're in. Thanks for signing up."}
            </div>
          ) : (
            <form
              className={s.signup}
              onSubmit={(e) => {
                e.preventDefault();
                submit(email);
              }}
            >
              <BotTrap value={trap} onChange={setTrap} />
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                autoComplete="email"
                required
              />
              <button type="submit" disabled={sending}>
                {sending ? "Joining…" : "Join →"}
              </button>
            </form>
          )}
          {failure && !done && (
            <SignupError
              error={failure.error}
              suggestion={failure.suggestion}
              onUseSuggestion={(fixed) => {
                setEmail(fixed);
                submit(fixed);
              }}
              onKeep={() => submit(email, true)}
              style={{ marginTop: 12, color: "rgba(255,255,255,0.7)" }}
            />
          )}
        </div>

        {/* Until launch the shop and help pages are closed (see proxy.ts) */}
        {!COMING_SOON && (
        <div>
          <div className={s.footerLabel}>Shop</div>
          <ul className={s.footerLinks}>
            {SHOP_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </div>
        )}

        <div>
          <div className={s.footerLabel}>Follow</div>
          <ul className={s.footerLinks}>
            {instagramUrl() && (
              <li>
                <a href={instagramUrl()} target="_blank" rel="noopener noreferrer">
                  Instagram
                </a>
              </li>
            )}
            {tiktokUrl() && (
              <li>
                <a href={tiktokUrl()} target="_blank" rel="noopener noreferrer">
                  TikTok
                </a>
              </li>
            )}
            <li>
              <a href={`mailto:${CONTACT_EMAIL}`}>Email</a>
            </li>
          </ul>
        </div>

        {!COMING_SOON && (
        <div>
          <div className={s.footerLabel}>Help</div>
          <ul className={s.footerLinks}>
            <li><Link href="/about">About</Link></li>
            <li><Link href="/contact">Contact</Link></li>
            <li><Link href="/preorder/status">Order status</Link></li>
            <li><Link href="/terms">Terms</Link></li>
            <li><Link href="/privacy">Privacy</Link></li>
            <li><Link href="/cookies">Cookies</Link></li>
            <li><Link href="/accessibility">Accessibility</Link></li>
          </ul>
        </div>
        )}
      </div>

      <div className={s.footerBottom}>
        <span>Colombo, Sri Lanka</span>
        <span>&copy; {new Date().getFullYear()} {SITE_NAME}</span>
      </div>

      <div className={s.wordmark} aria-hidden>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/undefined-dept-wordmark-white.png" alt="" width={2012} height={174} decoding="async" />
      </div>
    </footer>
  );
}
