"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import PageShell, { PageHead } from "@/components/site/PageShell";

export default function PreorderSuccess() {
  const id = useSearchParams().get("id") || "";

  return (
    <PageShell>
      <PageHead
        label="(Confirmed)"
        title="Pre-order placed"
        intro="Your pre-order has been received. We'll call or email to confirm it before it ships. You pay in cash when it arrives."
      />
      <div className="ud-wrap" style={{ paddingTop: 40, paddingBottom: 112, maxWidth: 560 }}>
        <div className="ud-summary">
          <div className="ud-label">Your pre-order ID</div>
          <div className="ud-display" style={{ fontSize: "clamp(24px, 3vw, 34px)", marginTop: 10, fontVariantNumeric: "tabular-nums" }}>
            {id || "—"}
          </div>
          <div className="ud-label" style={{ marginTop: 14 }}>
            Save it to check your order status
          </div>
        </div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 24 }}>
          <Link href="/preorder/status" className="ud-btn">
            Check status <span className="ud-arrow">→</span>
          </Link>
          <Link href="/shop" className="ud-btn ud-btn-ghost">
            Continue shopping
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
