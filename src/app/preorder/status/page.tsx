"use client";

import { useState } from "react";
import PageShell, { PageHead } from "@/components/site/PageShell";
import { lookupPreorder, type PreorderLookup } from "@/lib/preorders";
import { formatPrice } from "@/lib/products";

const statusColors: Record<string, string> = {
  pending: "#c49a2a",
  verified: "#2d8a4e",
  cancelled: "#c0392b",
};

export default function PreorderStatusPage() {
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<PreorderLookup | null>(null);
  const [message, setMessage] = useState("");
  const [checking, setChecking] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setChecking(true);
    const found = await lookupPreorder(query.trim());
    setChecking(false);
    if (found === "not-found" || found === "error") {
      setResult(null);
      setMessage(found === "not-found" ? "No preorder found" : "Couldn\u2019t check right now. Try again");
      return;
    }
    setResult(found);
    setMessage("");
  };

  return (
    <PageShell>
      <PageHead label="(Help)" title="Order status" intro="Enter the pre-order ID from your confirmation to see where your order is." />

      <div className="ud-wrap" style={{ paddingTop: 40, paddingBottom: 112, maxWidth: 560 }}>
        <form onSubmit={handleSearch} className="ud-form">
          <div className="ud-field">
            <label htmlFor="status-id">Pre-order ID</label>
            <input
              id="status-id"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="UD-XXXXXXXX"
              required
              className="ud-input"
            />
          </div>
          <button type="submit" disabled={checking} className="ud-btn ud-btn-block">
            {checking ? "Checking…" : "Check status"} {!checking && <span className="ud-arrow">→</span>}
          </button>
        </form>

        {message && (
          <div role="status" style={{ marginTop: 28, fontSize: 13, color: "var(--muted)" }}>
            {message}
          </div>
        )}

        {result && (
          <div className="ud-summary" style={{ marginTop: 32 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
              <span className="ud-display" style={{ fontSize: 24, fontVariantNumeric: "tabular-nums" }}>
                {result.id}
              </span>
              <span
                className="ud-label"
                style={{ color: statusColors[result.status], padding: "4px 10px", border: `1px solid ${statusColors[result.status]}` }}
              >
                {result.status}
              </span>
            </div>

            <dl className="ud-facts">
              <div><dt>Product</dt><dd>{result.productName}</dd></div>
              {result.color && <div><dt>Colour</dt><dd>{result.color}</dd></div>}
              <div><dt>Size</dt><dd>{result.size}</dd></div>
              <div><dt>Name</dt><dd>{result.firstName}</dd></div>
              <div><dt>Price</dt><dd>{formatPrice(result.price)}</dd></div>
              <div><dt>Date</dt><dd>{new Date(result.createdAt).toLocaleDateString()}</dd></div>
            </dl>

            <p style={{ margin: "20px 0 0", paddingTop: 16, borderTop: "1px solid var(--line)", fontSize: 13, lineHeight: 1.7, color: "var(--muted)" }}>
              {result.status === "pending" &&
                "Your pre-order is being reviewed. We\u2019ll reach out via email or phone to confirm."}
              {result.status === "verified" &&
                "Your pre-order has been verified. We\u2019ll dispatch your order and contact you with delivery details."}
              {result.status === "cancelled" &&
                "This pre-order has been cancelled. Contact us if you believe this is an error."}
            </p>
          </div>
        )}
      </div>
    </PageShell>
  );
}
