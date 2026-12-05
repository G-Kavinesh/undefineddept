// Server-only. The shop's emails: the customer's pre-order confirmation, the new-order
// note to the shop, and contact form messages. Each has a plain-text and a simple
// HTML version.
import type { Email } from "@/lib/mail";
import type { Preorder } from "@/lib/preorders";
import { formatPrice, titleCase } from "@/lib/products";
import { CONTACT_EMAIL } from "@/lib/socials";
import { DELIVERY_TIME, SITE_NAME, SITE_URL } from "@/lib/site";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// "UD-01 UNDEFINED TEE" -> "UD-01 Undefined Tee": the code stays in capitals
function productTitle(name: string) {
  const m = name.match(/^([A-Z]+-\d+)\s+(.+)$/);
  return m ? `${m[1]} ${titleCase(m[2])}` : titleCase(name);
}

const item = (p: Preorder) =>
  `${productTitle(p.productName)}${p.color ? ` — ${titleCase(p.color)}` : ""}, size ${p.size}`;

// A plain, single-column layout that reads well in any mail app
function layout(title: string, body: string) {
  return `<!doctype html><html><body style="margin:0;padding:0;background:#ffffff">
<div style="max-width:520px;margin:0 auto;padding:32px 24px;font:15px/1.6 'Helvetica Neue',Helvetica,Arial,sans-serif;color:#111">
<div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#6b6b6b">${esc(SITE_NAME)}</div>
<h1 style="margin:12px 0 24px;font-size:24px;font-weight:400;letter-spacing:-.01em">${esc(title)}</h1>
${body}
</div></body></html>`;
}

const row = (label: string, value: string) =>
  `<tr><td style="padding:6px 16px 6px 0;color:#6b6b6b;vertical-align:top;white-space:nowrap">${esc(label)}</td><td style="padding:6px 0">${esc(value)}</td></tr>`;

export function preorderConfirmation(p: Preorder, dispatchNote?: string): Email {
  const subject = `Your pre-order ${p.id} is in`;
  const steps = [
    `We'll call you on ${p.phone} to confirm your order.`,
    dispatchNote ? `${dispatchNote}.` : "We'll let you know when it ships.",
    `${DELIVERY_TIME} Pay the courier ${formatPrice(p.price)} in cash when it arrives.`,
  ];
  const text = [
    `Hi ${p.firstName},`,
    "",
    "Thanks for pre-ordering. Here's what you ordered:",
    "",
    item(p),
    `Total: ${formatPrice(p.price)}, cash on delivery`,
    "Delivery: free in Colombo and suburbs",
    `Pre-order ID: ${p.id}`,
    "",
    "What happens next",
    ...steps.map((s, i) => `${i + 1}. ${s}`),
    "",
    "Delivering to",
    p.address,
    `${p.city} ${p.postalCode}`,
    "",
    `Check your order any time: ${SITE_URL}/preorder/status`,
    "",
    `All sales are final. If anything's wrong, reply to this email or write to ${CONTACT_EMAIL}.`,
    "",
    SITE_NAME,
  ].join("\n");

  const html = layout(
    "Your pre-order is in",
    `<p style="margin:0 0 20px">Hi ${esc(p.firstName)}, thanks for pre-ordering. Here's what you ordered.</p>
<table style="border-collapse:collapse;margin:0 0 24px">
${row("Item", item(p))}
${row("Total", `${formatPrice(p.price)}, cash on delivery`)}
${row("Delivery", "Free in Colombo and suburbs")}
${row("Pre-order ID", p.id)}
${row("Delivering to", `${p.address}, ${p.city} ${p.postalCode}`)}
</table>
<h2 style="margin:0 0 8px;font-size:13px;font-weight:700;letter-spacing:.06em;text-transform:uppercase">What happens next</h2>
<ol style="margin:0 0 24px;padding-left:20px">${steps.map((s) => `<li style="margin:0 0 6px">${esc(s)}</li>`).join("")}</ol>
<p style="margin:0 0 24px"><a href="${SITE_URL}/preorder/status" style="color:#111">Check your order status</a></p>
<p style="margin:0;color:#6b6b6b;font-size:13px">All sales are final. If anything's wrong, just reply to this email.</p>`
  );

  return { to: p.email, subject, text, html };
}

export function newPreorderNotice(p: Preorder, to: string): Email {
  const subject = `New pre-order ${p.id}: ${p.color ? `${titleCase(p.color)} / ` : ""}${p.size}`;
  const fields: [string, string][] = [
    ["Pre-order ID", p.id],
    ["Item", item(p)],
    ["Total", `${formatPrice(p.price)} (cash on delivery)`],
    ["Name", `${p.firstName} ${p.lastName}`],
    ["Phone", p.phone],
    ["Email", p.email],
    ["Address", `${p.address}, ${p.city} ${p.postalCode}`],
    ["Placed", new Date(p.createdAt).toLocaleString("en-GB", { timeZone: "Asia/Colombo" })],
  ];
  const text = [...fields.map(([k, v]) => `${k}: ${v}`), "", `Admin: ${SITE_URL}/manage-cb26`].join("\n");
  const html = layout(
    `New pre-order ${p.id}`,
    `<table style="border-collapse:collapse;margin:0 0 24px">${fields.map(([k, v]) => row(k, v)).join("")}</table>
<p style="margin:0"><a href="${SITE_URL}/manage-cb26" style="color:#111">Open the admin</a></p>`
  );
  return { to, subject, text, html, replyTo: p.email };
}

export function contactMessage(m: { name: string; email: string; message: string }, to: string): Email {
  const subject = `Message from ${m.name}`;
  const text = `${m.message}\n\n— ${m.name} <${m.email}>\nSent from the contact form on ${SITE_URL}`;
  const html = layout(
    subject,
    `<p style="margin:0 0 20px;white-space:pre-wrap">${esc(m.message)}</p>
<p style="margin:0;color:#6b6b6b;font-size:13px">${esc(m.name)} &lt;${esc(m.email)}&gt; · reply to this email to answer</p>`
  );
  return { to, subject, text, html, replyTo: m.email };
}
