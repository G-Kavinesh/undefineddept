import type { Metadata } from "next";
import InfoPage, { InfoSection as Section } from "@/components/InfoPage";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The terms that apply to orders, pricing, delivery, payment and returns at Undefined Department.",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <InfoPage title="Terms & conditions">
      <Section title="1. General">
        These terms govern your use of undefineddept.com and any purchases made through it.
        By placing an order you agree to these terms in full.
      </Section>
      <Section title="2. Orders & pricing">
        All prices are listed in Sri Lankan Rupees (LKR). We reserve the right to update prices
        at any time. Once an order is confirmed, the price at the time of purchase applies.
        Orders are subject to availability.
      </Section>
      <Section title="3. Delivery & payment">
        Delivery is free anywhere in Colombo and its suburbs. For other parts of Sri Lanka,
        we&apos;ll confirm delivery when we call about your order. Payment is cash on delivery:
        you pay the courier when your order arrives. We confirm every order by phone or email
        before it ships. Delivery takes 3–5 business days once an order ships; pre-orders ship
        when they are ready, as shown on the product page. We don&apos;t ship outside Sri Lanka
        at the moment.
      </Section>
      <Section title="4. Returns">
        All sales are final: we don&apos;t accept returns or exchanges, so please check the size
        guide before you order. If your item arrives faulty or isn&apos;t what you ordered, contact
        us at hello@undefineddept.com and we&apos;ll sort it out.
      </Section>
      <Section title="5. Intellectual property">
        All content on this site — including logos, images, and copy — is the property of
        Undefined Department and may not be reproduced without written permission.
      </Section>
      <Section title="6. Limitation of liability">
        Undefined Department is not liable for any indirect or consequential damages arising from
        the use of this site or our products, to the maximum extent permitted by law.
      </Section>
    </InfoPage>
  );
}
