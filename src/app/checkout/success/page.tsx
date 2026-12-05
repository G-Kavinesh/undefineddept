"use client";

import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import PageShell, { PageHead } from "@/components/site/PageShell";

// A reference made once per visit to this page, in the browser (cleared on leaving,
// so the next order gets a new one)
let reference = "";
const getReference = () => (reference ||= `CLB-${Date.now().toString(36).toUpperCase()}`);
const noSubscribe = () => () => {};

export default function SuccessPage() {
  const orderNumber = useSyncExternalStore(noSubscribe, getReference, () => "");
  useEffect(() => () => void (reference = ""), []);

  return (
    <PageShell>
      <PageHead
        label="(Confirmed)"
        title="Order confirmed"
        intro="Thank you for your order. We'll send you a confirmation email with tracking details once your items have shipped."
      />
      <div className="ud-wrap" style={{ paddingTop: 40, paddingBottom: 112, maxWidth: 560 }}>
        <div className="ud-summary">
          <div className="ud-label">Order number</div>
          <div className="ud-display" style={{ fontSize: "clamp(24px, 3vw, 34px)", marginTop: 10, fontVariantNumeric: "tabular-nums" }}>
            {orderNumber || "—"}
          </div>
        </div>
        <div style={{ marginTop: 24 }}>
          <Link href="/shop" className="ud-btn">
            Continue shopping <span className="ud-arrow">→</span>
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
