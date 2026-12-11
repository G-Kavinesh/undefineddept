"use client";

import { useState, FormEvent } from "react";
import PageShell from "@/components/site/PageShell";
import InfoNav from "@/components/site/InfoNav";
import { BotTrap } from "@/components/SignupFields";
import { CONTACT_EMAIL } from "@/lib/socials";
import s from "./contact.module.css";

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
    <PageShell>
      <div className={s.contact}>
        <div className={`ud-wrap ${s.inner}`}>
          <div className={s.content}>
            <div className={s.intro}>
              <h1 className={`ud-display ${s.title}`}>Contact</h1>
              <p>
                Have a question about your order, sizing, or anything else? Drop us a message and
                we&apos;ll get back to you within 24 hours.
              </p>
              <div className={s.direct}>
                <span className="ud-label ud-label-ink">Email us directly</span>
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              </div>
            </div>

            <section className={s.panel} aria-labelledby="contact-form-title">
              <h2 id="contact-form-title">Send us a message</h2>
              {sent ? (
                <p className={s.feedback} role="status">
                  Message sent. We&apos;ll be in touch.
                </p>
              ) : (
                <form onSubmit={handleSubmit} className="ud-form">
                  <BotTrap value={trap} onChange={setTrap} />
                  <div className={`ud-row-2 ${s.fields}`}>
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
                  {error && <p role="alert" className={s.feedback}>{error}</p>}
                  <button type="submit" disabled={sending} className={`ud-btn ${s.submit}`}>
                    {sending ? "Sending..." : "Send message"}
                    {!sending && <span aria-hidden="true">&rarr;</span>}
                  </button>
                </form>
              )}
            </section>
          </div>

          <div className={s.help}>
            <InfoNav />
          </div>
        </div>
      </div>
    </PageShell>
  );
}
