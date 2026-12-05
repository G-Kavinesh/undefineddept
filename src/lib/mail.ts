// Server-only. Sends email through the hello@undefineddept.com mailbox on the cPanel
// server, over SMTP. Set these in Vercel (Settings → Environment Variables):
//
//   SMTP_HOST  titanium.pvtwebs.com   (the name on the server's certificate)
//   SMTP_PORT  465
//   SMTP_USER  hello@undefineddept.com
//   SMTP_PASS  the mailbox password
//
// Until they're set, nothing is sent: pre-orders still go through and are logged, and
// the contact form says it can't send.
import nodemailer from "nodemailer";
import { CONTACT_EMAIL } from "@/lib/socials";
import { SITE_NAME } from "@/lib/site";

type Smtp = { host: string; port: number; user: string; pass: string };

function smtpConfig(): Smtp | null {
  const { SMTP_HOST: host, SMTP_PORT, SMTP_USER: user, SMTP_PASS: pass } = process.env;
  if (!host || !user || !pass) return null;
  return { host, port: Number(SMTP_PORT) || 465, user, pass };
}

export function mailConfigured() {
  return smtpConfig() !== null;
}

// Where order and contact emails for the shop go
export const SHOP_INBOX = process.env.SHOP_INBOX || CONTACT_EMAIL;

let transport: ReturnType<typeof nodemailer.createTransport> | null = null;

export type Email = { to: string; subject: string; text: string; html: string; replyTo?: string };

// True once the server has accepted the email
export async function sendMail(email: Email) {
  const smtp = smtpConfig();
  if (!smtp) {
    console.warn(`Email not set up, not sent: "${email.subject}"`);
    return false;
  }
  transport ??= nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.port === 465,
    auth: { user: smtp.user, pass: smtp.pass },
  });
  await transport.sendMail({
    from: { name: SITE_NAME, address: smtp.user },
    ...email,
    signal: AbortSignal.timeout(20_000),
  });
  return true;
}
