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
        onSelect("SELF_SERVICE");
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
          background: "#1f1f1f",
          padding: 24,
          borderRadius: 12,
          boxShadow: "0 10px 30px rgba(0,0,0,0.6)",
          display: "flex",
          flexDirection: "column",
          gap: 14,
        }}
      >
        <h3 style={{ margin: 0 }}>
          Select Quick Order Type
        </h3>

        <button
          onClick={() => onSelect("PARCEL")}
          style={buttonStyle}
        >
          1️⃣ 📦 Parcel
        </button>

        <button
          onClick={() => onSelect("SELF_SERVICE")}
          style={buttonStyle}
        >
          2️⃣ 🧾 Self Service
        </button>

        <button
          onClick={onClose}
          style={{
            ...buttonStyle,
            background: "#333",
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
  background: "#2563eb",
  color: "#fff",
  fontWeight: 600,
  cursor: "pointer",
};