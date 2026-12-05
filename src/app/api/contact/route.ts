import { isValidEmail } from "@/lib/email-rules";
import { contactMessage } from "@/lib/emails";
import { mailConfigured, sendMail, SHOP_INBOX } from "@/lib/mail";
import { clientIp, hit } from "@/lib/redis";
import { CONTACT_EMAIL } from "@/lib/socials";

// The contact form: sends the message to the shop's inbox, with the visitor's address
// as reply-to so answering is one click.
const CONTACT_LIMIT = { max: 5, windowSeconds: 10 * 60 };

const reject = (error: string, status = 400) => Response.json({ error }, { status });

function text(value: unknown, max: number) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed && trimmed.length <= max ? trimmed : null;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);

  // Hidden field only bots fill in: they get a normal-looking reply, nothing is sent
  if (body?.website) return Response.json({ ok: true });

  const name = text(body?.name, 80)?.replace(/\s+/g, " ");
  const email = text(body?.email, 254)?.toLowerCase();
  const message = text(body?.message, 4000);
  if (!name) return reject("Please enter your name.");
  if (!email || !isValidEmail(email)) return reject("That doesn't look like a valid email address.");
  if (!message) return reject("Please write a message (up to 4,000 characters).");

  if (!mailConfigured()) {
    return reject(`Messages can't be sent from here just yet. Please email us at ${CONTACT_EMAIL}.`, 503);
  }

  try {
    const attempts = await hit(`ratelimit:contact:${clientIp(request)}`, CONTACT_LIMIT.windowSeconds);
    if (attempts > CONTACT_LIMIT.max) return reject("Too many messages. Please wait a few minutes and try again.", 429);
  } catch (err) {
    // The limit is a nicety; a Redis hiccup shouldn't stop a real message
    console.error("Contact rate limit check failed", err);
  }

  try {
    await sendMail(contactMessage({ name, email, message }, SHOP_INBOX));
    return Response.json({ ok: true });
  } catch (err) {
    console.error("Sending contact message failed", err);
    return reject(`Couldn't send your message just now. Please try again, or email us at ${CONTACT_EMAIL}.`, 502);
  }
}
