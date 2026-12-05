"use client";

import { useState, FormEvent } from "react";
import InfoPage from "@/components/InfoPage";
import { BotTrap } from "@/components/SignupFields";
import { CONTACT_EMAIL } from "@/lib/socials";

// The form sends to the shop's inbox through /api/contact
export default function ContactPage() {
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const [trap, setTrap] = useState("");

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSending(true);
    setError("");
    const data = new FormData(e.currentTarget);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: data.get("name"),
          email: data.get("email"),
          message: data.get("message"),
          website: trap,
        }),
      });
      const reply = await res.json().catch(() => ({}));
      if (res.ok) {
        setSent(true);
        return;
      }
      setError(reply.error ?? `Couldn't send your message. Please email us at ${CONTACT_EMAIL}.`);
    } catch {
      setError(`Couldn't send your message. Please email us at ${CONTACT_EMAIL}.`);
    }
    setSending(false);
  };

  return (
    <InfoPage
      title="Contact"
      intro={
        <>
          Have a question about your order, sizing, or anything else? Drop us a message and
          we&apos;ll get back to you within 24 hours.
        </>
      }
    >
      <p>
        <span className="ud-label ud-label-ink">Email</span>
        <br />
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </p>

      {sent ? (
        <div className="ud-choice" role="status" style={{ marginTop: 32 }}>
          Message sent — we&apos;ll be in touch
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="ud-form" style={{ marginTop: 32, maxWidth: 560 }}>
          <BotTrap value={trap} onChange={setTrap} />
          <div className="ud-row-2">
            <div className="ud-field">
              <label htmlFor="contact-name">Name</label>
              <input id="contact-name" type="text" name="name" autoComplete="name" required className="ud-input" />
            </div>
            <div className="ud-field">
              <label htmlFor="contact-email">Email</label>
              <input id="contact-email" type="email" name="email" autoComplete="email" required className="ud-input" />
            </div>
          </div>
          <div className="ud-field">
            <label htmlFor="contact-message">Message</label>
            <textarea id="contact-message" name="message" required maxLength={4000} rows={6} className="ud-input" />
          </div>
          <button type="submit" disabled={sending} className="ud-btn ud-btn-block" style={{ marginTop: 6 }}>
            {sending ? "Sending…" : "Send message"} {!sending && <span className="ud-arrow">→</span>}
          </button>
          {error && (
            <div role="alert" style={{ fontSize: 12, color: "var(--accent)" }}>
              {error}
            </div>
          )}
        </form>
      )}
    </InfoPage>
  );
}
