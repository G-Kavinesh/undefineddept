"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import SilkBackground from "@/components/SilkBackground";
import { BotTrap, SignupError } from "@/components/SignupFields";
import { addSubscriber, type SignupResult } from "@/lib/subscribers";
import { COMING_SOON, SITE_NAME } from "@/lib/site";
import {
  CONTACT_EMAIL,
  SOCIALS,
  WEBSITE_LABEL,
  WEBSITE_URL,
  instagramUrl,
  tiktokUrl,
  whatsappUrl,
} from "@/lib/socials";

type Row = {
  label: string;
  detail: string;
  href: string; // empty: account not set up yet, so the row is left out
  icon: React.ReactNode;
  external?: boolean;
};

const allRows: Row[] = [
  ...(COMING_SOON
    ? []
    : [{ label: "Shop", detail: WEBSITE_LABEL, href: "/shop", icon: <BagIcon /> }]),
  {
    label: "Instagram",
    detail: SOCIALS.instagram ? `@${SOCIALS.instagram}` : "",
    href: instagramUrl(),
    icon: <InstagramIcon />,
    external: true,
  },
  {
    label: "TikTok",
    detail: SOCIALS.tiktok ? `@${SOCIALS.tiktok}` : "",
    href: tiktokUrl(),
    icon: <TikTokIcon />,
    external: true,
  },
  {
    label: "WhatsApp",
    detail: "Sizing, orders, anything",
    href: whatsappUrl(),
    icon: <WhatsAppIcon />,
    external: true,
  },
  {
    label: "Email",
    detail: CONTACT_EMAIL,
    href: `mailto:${CONTACT_EMAIL}`,
    icon: <MailIcon />,
  },
  {
    label: "Website",
    detail: WEBSITE_LABEL,
    href: WEBSITE_URL,
    icon: <GlobeIcon />,
    external: true,
  },
];

const rows = allRows.filter((row) => row.href);

// The round icon buttons under the bio: the socials and contact, not the shop
const iconLinks = rows.filter((row) => row.label !== "Shop");

export default function LinksPage() {
  return (
    <div style={{ minHeight: "100svh", display: "flex", flexDirection: "column" }}>
      <SilkBackground />

      <main
        style={{
          position: "relative",
          zIndex: 1,
          flex: 1,
          width: "100%",
          maxWidth: 440,
          margin: "0 auto",
          padding: "clamp(48px, 10svh, 96px) 20px 32px",
          boxSizing: "border-box",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* The wordmark file has wide empty margins: the frame crops to the lettering */}
        <Link
          href="/"
          aria-label={`${SITE_NAME} home`}
          className="cs-logo"
          style={{ display: "block", width: "min(320px, 82vw)", aspectRatio: "2100 / 200", overflow: "hidden" }}
        >
          <Image
            src="/images/undefined-dept-logo.png"
            alt=""
            width={2100}
            height={749}
            loading="eager"
            fetchPriority="high"
            style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "50% 47%", display: "block" }}
          />
        </Link>

        {/* The logo shows the name, so the heading is for screen readers only */}
        <h1 style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)", whiteSpace: "nowrap" }}>
          {SITE_NAME}
        </h1>
        <p
          className="lt-in"
          style={{
            margin: "20px 0 0",
            fontSize: 13,
            fontWeight: 500,
            lineHeight: 1.6,
            letterSpacing: "0.02em",
            color: "var(--text)",
            textAlign: "center",
            animationDelay: "0.18s",
          }}
        >
          Building a culture with no boundaries
        </p>

        <ul className="lt-in lt-socials" aria-label="Socials" style={{ animationDelay: "0.26s" }}>
          {iconLinks.map((row) => (
            <li key={row.label}>
              <a
                href={row.href}
                aria-label={row.label}
                title={row.label}
                {...(row.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {row.icon}
              </a>
            </li>
          ))}
        </ul>

        {COMING_SOON && <UpdatesCard />}

        <nav aria-label="Links" style={{ width: "100%", marginTop: COMING_SOON ? 12 : 36 }}>
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 10 }}>
            {rows.map((row, i) => (
              <li key={row.label} className="lt-in" style={{ animationDelay: `${0.4 + i * 0.06}s` }}>
                <LinkRow row={row} />
              </li>
            ))}
          </ul>
        </nav>
      </main>

      <footer
        style={{
          position: "relative",
          zIndex: 1,
          padding: "8px 16px 28px",
          textAlign: "center",
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: "0.02em",
          color: "var(--text)",
        }}
      >
        &copy; {new Date().getFullYear()} {SITE_NAME} · Colombo, Sri Lanka
      </footer>
    </div>
  );
}

function LinkRow({ row }: { row: Row }) {
  const body = (
    <>
      <span className="lt-icon" aria-hidden>
        {row.icon}
      </span>
      <span style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 2 }}>
        <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text)" }}>{row.label}</span>
        {row.detail && <span className="lt-detail">{row.detail}</span>}
      </span>
      <span className="lt-arrow" aria-hidden>
        {row.external || row.href.startsWith("mailto:") ? "↗" : "→"}
      </span>
    </>
  );

  if (row.href.startsWith("/")) {
    return (
      <Link href={row.href} className="lt-row">
        {body}
      </Link>
    );
  }

  return (
    <a
      href={row.href}
      className="lt-row"
      {...(row.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
    >
      {body}
    </a>
  );
}

// While the shop is closed, the top of the page is the email signup: people
// arriving from a bio link are the ones most likely to want it.
function UpdatesCard() {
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
    if (!result.ok) {
      setFailure(result);
      return;
    }
    setDone(result.already ? "already" : "new");
  };

  return (
    <section
      className="lt-in lt-updates"
      aria-labelledby="lt-updates-title"
      style={{ animationDelay: "0.32s", marginTop: 28 }}
    >
      <h2 id="lt-updates-title" style={{ margin: 0, fontSize: 15, fontWeight: 500, lineHeight: 1.4 }}>
        Get updates by email
      </h2>

      {done ? (
        <div role="status" className="lt-done">
          {done === "already" ? "You're already signed up." : "You're in. Thanks for signing up."}
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submit(email);
          }}
          className="lt-form"
        >
          <BotTrap value={trap} onChange={setTrap} />
          <label htmlFor="lt-email" style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
            Email address
          </label>
          <input
            id="lt-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            autoComplete="email"
            required
          />
          <button type="submit" disabled={sending}>
            {sending ? "Joining…" : "Join"}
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
          style={{ marginTop: 10, color: "rgba(247,244,238,0.7)" }}
        />
      )}
    </section>
  );
}

/* Icons: filled brand glyphs on a 24 grid, in the text colour so they sit with the
   rest of the page */

function Glyph({ children }: { children: React.ReactNode }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable="false">
      {children}
    </svg>
  );
}

function InstagramIcon() {
  return (
    <Glyph>
      <path
        fillRule="evenodd"
        d="M7.5 2h9A5.5 5.5 0 0 1 22 7.5v9a5.5 5.5 0 0 1-5.5 5.5h-9A5.5 5.5 0 0 1 2 16.5v-9A5.5 5.5 0 0 1 7.5 2zm0 2A3.5 3.5 0 0 0 4 7.5v9A3.5 3.5 0 0 0 7.5 20h9a3.5 3.5 0 0 0 3.5-3.5v-9A3.5 3.5 0 0 0 16.5 4h-9zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm5.25-3.5a1.25 1.25 0 1 1 0 2.5 1.25 1.25 0 0 1 0-2.5z"
      />
    </Glyph>
  );
}

function TikTokIcon() {
  return (
    <Glyph>
      <path d="M16.6 2h-3.4v13.3a2.9 2.9 0 1 1-2.9-2.9c.3 0 .6 0 .9.1V9.1a6.3 6.3 0 1 0 5.4 6.2V8.6a7.6 7.6 0 0 0 4.4 1.4V6.6a4.4 4.4 0 0 1-4.4-4.6z" />
    </Glyph>
  );
}

function WhatsAppIcon() {
  return (
    <Glyph>
      <path
        fillRule="evenodd"
        d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 1.8a8.2 8.2 0 1 1-4.2 15.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 0 1 12 3.8zM8.6 7.4c-.2 0-.5 0-.8.4-.3.3-1 1-1 2.5s1 2.9 1.2 3.1c.1.2 2 3.2 5 4.4 2.5 1 3 .8 3.5.7.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4l-.5-.3-1.8-.9c-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.6.1-.3-.1-1.1-.4-2.1-1.3-.8-.7-1.3-1.5-1.4-1.8-.2-.3 0-.4.1-.5l.4-.5.3-.5v-.5l-.8-2c-.2-.5-.4-.5-.6-.5h-.5z"
      />
    </Glyph>
  );
}

function MailIcon() {
  return (
    <Glyph>
      <path d="M4 4h16a2 2 0 0 1 2 2v.4l-10 6.2L2 6.4V6a2 2 0 0 1 2-2zm-2 4.7 9.5 5.9a1 1 0 0 0 1 0L22 8.7V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.7z" />
    </Glyph>
  );
}

function GlobeIcon() {
  return (
    <Glyph>
      <path
        fillRule="evenodd"
        d="M12 2a10 10 0 1 1 0 20 10 10 0 0 1 0-20zm-2.1 2.3A8 8 0 0 0 4.1 11h3.4c.1-2.5.9-4.8 2.4-6.7zm4.2 0c1.5 1.9 2.3 4.2 2.4 6.7h3.4a8 8 0 0 0-5.8-6.7zM12 4.6c-1.4 1.7-2.4 3.9-2.5 6.4h5c-.1-2.5-1.1-4.7-2.5-6.4zM4.1 13a8 8 0 0 0 5.8 6.7c-1.5-1.9-2.3-4.2-2.4-6.7H4.1zm5.4 0c.1 2.5 1.1 4.7 2.5 6.4 1.4-1.7 2.4-3.9 2.5-6.4h-5zm7 0c-.1 2.5-.9 4.8-2.4 6.7a8 8 0 0 0 5.8-6.7h-3.4z"
      />
    </Glyph>
  );
}

function BagIcon() {
  return (
    <Glyph>
      <path
        fillRule="evenodd"
        d="M12 2a4 4 0 0 1 4 4v1h3.1a1 1 0 0 1 1 .9l1 12a1 1 0 0 1-1 1.1H3.9a1 1 0 0 1-1-1.1l1-12a1 1 0 0 1 1-.9H8V6a4 4 0 0 1 4-4zm0 2a2 2 0 0 0-2 2v1h4V6a2 2 0 0 0-2-2z"
      />
    </Glyph>
  );
}
