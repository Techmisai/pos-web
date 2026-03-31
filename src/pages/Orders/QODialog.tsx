import React, { useEffect } from "react";
import { QOType } from "@/domain";

type Props = {
  open: boolean;
  onClose: () => void;
  onSelect: (type: QOType) => void;
};

export function QODialog({
  open,
  onClose,
  onSelect,
}: Props) {

  useEffect(() => {
    if (!open) return;

    const handleKey = (e: KeyboardEvent) => {
      e.preventDefault();
      e.stopPropagation();

      if (e.key === "1") {
        onSelect("PARCEL");
      }

      if (e.key === "2") {
        onSelect("REGULAR");
      }

      if (e.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKey, true);

    return () => {
      window.removeEventListener("keydown", handleKey, true);
    };
  }, [open, onSelect, onClose]);

  if (!open) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 9999,
      }}
    >
      <div
        style={{
          width: 360,
          background: "var(--bg-secondary)",
          padding: 24,
          borderRadius: 12,
          boxShadow: "var(--shadow-lg)",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <h3 style={{ margin: 0, color: "var(--text-primary)" }}>
          Select Quick Order Type
        </h3>

        <button
          onClick={() => onSelect("PARCEL")}
          style={buttonStyle}
        >
          1️⃣ 📦 Parcel
        </button>

        <button
          onClick={() => onSelect("REGULAR")}
          style={buttonStyle}
        >
          2️⃣ 🧾 REGULAR
        </button>

        <button
          onClick={onClose}
          style={{
            ...buttonStyle,
            background: "var(--bg-tertiary)",
            color: "var(--text-primary)",
          }}
        >
          Esc ❌ Cancel
        </button>
      </div>
    </div>
  );
}

const buttonStyle: React.CSSProperties = {
  padding: "12px 14px",
  borderRadius: 8,
  border: "none",
  background: "var(--accent-primary)",
  color: "#fff",
  fontWeight: 600,
  cursor: "pointer",
};