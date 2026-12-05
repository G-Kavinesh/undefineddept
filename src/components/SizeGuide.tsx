"use client";

import { useEffect, useRef } from "react";

// From the Undefined Tee 001 size chart, in inches. Chest is the flat width,
// armpit to armpit.
const MEASUREMENTS = [
  { size: "S", shoulder: "20.5", sleeve: "8.5", chest: "20.0", length: "28.5" },
  { size: "M", shoulder: "21.0", sleeve: "9.0", chest: "21.0", length: "29.0" },
  { size: "L", shoulder: "21.5", sleeve: "9.5", chest: "22.0", length: "29.5" },
];

const cellStyle: React.CSSProperties = {
  padding: "10px 6px",
  textAlign: "center",
  fontSize: 13,
  fontVariantNumeric: "tabular-nums",
};

const headerCellStyle: React.CSSProperties = {
  ...cellStyle,
  fontSize: 11,
  letterSpacing: "0.04em",
  textTransform: "uppercase",
  fontWeight: 500,
  color: "var(--text)",
  borderBottom: "1px solid var(--text)",
};

const bodyCellStyle: React.CSSProperties = {
  ...cellStyle,
  color: "var(--text-muted)",
  borderBottom: "1px solid var(--border)",
};

export default function SizeGuide({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      ref={overlayRef}
      onClick={(e) => {
        if (e.target === overlayRef.current) onClose();
      }}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1000,
        background: "var(--overlay)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 20,
      }}
    >
      <div
        className="size-guide-modal"
        style={{
          background: "var(--modal-bg)",
          width: "100%",
          maxWidth: 520,
          maxHeight: "90vh",
          overflow: "auto",
          padding: "40px clamp(20px, 5vw, 32px)",
          position: "relative",
          border: "1px solid var(--line)",
        }}
      >
        {/* Close */}
        <button
          onClick={onClose}
          aria-label="Close size guide"
          style={{
            position: "absolute",
            top: 16,
            right: 16,
            width: 32,
            height: 32,
            border: 0,
            background: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              position: "absolute",
              width: 16,
              height: 1.5,
              background: "var(--text-muted)",
              transform: "rotate(45deg)",
            }}
          />
          <span
            style={{
              position: "absolute",
              width: 16,
              height: 1.5,
              background: "var(--text-muted)",
              transform: "rotate(-45deg)",
            }}
          />
        </button>

        <div className="ud-label">Undefined Tee 001 — Measurements</div>
        <h2 className="ud-display" style={{ margin: "12px 0 0", fontSize: 30 }}>
          Size guide
        </h2>

        <p
          style={{
            marginTop: 16,
            fontSize: 12,
            lineHeight: 1.6,
            color: "var(--text-muted)",
          }}
        >
          All measurements in inches, and may vary by ±0.5 inch from piece to piece. Unisex
          sizing, in an oversized fit with dropped shoulders: if you prefer a more regular fit,
          size down.
        </p>

        {/* Table */}
        <table
          style={{
            width: "100%",
            marginTop: 24,
            borderCollapse: "collapse",
            fontFamily: "var(--font-sans)",
          }}
        >
          <thead>
            <tr>
              <th style={headerCellStyle}>Size</th>
              <th style={headerCellStyle}>Shoulder</th>
              <th style={headerCellStyle}>Sleeve</th>
              <th style={headerCellStyle}>Chest</th>
              <th style={headerCellStyle}>Length</th>
            </tr>
          </thead>
          <tbody>
            {MEASUREMENTS.map((row) => (
              <tr key={row.size}>
                <td style={{ ...bodyCellStyle, fontWeight: 500, color: "var(--text)" }}>
                  {row.size}
                </td>
                <td style={bodyCellStyle}>{row.shoulder}</td>
                <td style={bodyCellStyle}>{row.sleeve}</td>
                <td style={bodyCellStyle}>{row.chest}</td>
                <td style={bodyCellStyle}>{row.length}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* How to measure */}
        <div style={{ marginTop: 24 }}>
          <h3 className="ud-label ud-label-ink" style={{ margin: "0 0 12px", fontWeight: 500 }}>
            How to measure
          </h3>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              fontSize: 12,
              lineHeight: 1.6,
              color: "var(--text-muted)",
            }}
          >
            <div>
              <span style={{ fontWeight: 500, color: "var(--text)" }}>Shoulder</span> — From one
              shoulder edge to the other.
            </div>
            <div>
              <span style={{ fontWeight: 500, color: "var(--text)" }}>Sleeve</span> — From the
              shoulder seam to the end of the sleeve.
            </div>
            <div>
              <span style={{ fontWeight: 500, color: "var(--text)" }}>Chest</span> — Lay the tee flat
              and measure straight across the fullest part of the chest, armpit to armpit.
            </div>
            <div>
              <span style={{ fontWeight: 500, color: "var(--text)" }}>Length</span> — From the
              highest point of the shoulder down to the bottom hem.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
