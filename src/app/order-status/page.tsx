"use client";

import { useState, FormEvent } from "react";
import InfoPage from "@/components/InfoPage";

export default function OrderStatusPage() {
  const [searched, setSearched] = useState(false);
  const [orderNumber, setOrderNumber] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSearched(true);
  };

  return (
    <InfoPage title="Order status" intro="Enter your order number and email to check the status of your order.">
      <form onSubmit={handleSubmit} className="ud-form" style={{ maxWidth: 480 }}>
        <div className="ud-field">
          <label htmlFor="order-number">Order number</label>
          <input
            id="order-number"
            type="text"
            name="orderNumber"
            required
            className="ud-input"
            placeholder="CLB-XXXXXXX"
            value={orderNumber}
            onChange={(e) => {
              setOrderNumber(e.target.value);
              setSearched(false);
            }}
          />
        </div>
        <div className="ud-field">
          <label htmlFor="order-email">Email</label>
          <input id="order-email" type="email" name="email" autoComplete="email" required className="ud-input" placeholder="you@email.com" />
        </div>
        <button type="submit" className="ud-btn ud-btn-block" style={{ marginTop: 6 }}>
          Track order <span className="ud-arrow">→</span>
        </button>
      </form>

      {searched && (
        <div className="ud-summary" style={{ marginTop: 32, maxWidth: 480 }}>
          <div className="ud-label ud-label-ink" style={{ marginBottom: 18, fontVariantNumeric: "tabular-nums" }}>
            Order {orderNumber.toUpperCase()}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <StatusStep label="Order placed" done />
            <StatusStep label="Payment confirmed" done />
            <StatusStep label="Preparing" done />
            <StatusStep label="Shipped" active />
            <StatusStep label="Delivered" />
          </div>
          <div style={{ marginTop: 20, fontSize: 12, color: "var(--muted)" }}>Estimated delivery: 3–5 business days</div>
        </div>
      )}
    </InfoPage>
  );
}

function StatusStep({
  label,
  done,
  active,
}: {
  label: string;
  done?: boolean;
  active?: boolean;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
      <div
        style={{
          width: 8,
          height: 8,
          borderRadius: "50%",
          background: done || active ? "var(--text)" : "var(--dot-inactive)",
          border: active ? "2px solid var(--text)" : "none",
          boxSizing: active ? "content-box" : "border-box",
        }}
      />
      <span
        style={{
          fontSize: 12,
          color: done || active ? "var(--text)" : "var(--text-muted)",
          fontWeight: active ? 500 : 400,
        }}
      >
        {label}
      </span>
    </div>
  );
}
