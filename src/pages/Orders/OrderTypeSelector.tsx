import React from "react";
import { OrderType } from "@/domain";

const ORDER_TYPES: {
  type: OrderType;
  label: string;
}[] = [
  { type: "DINE_IN", label: "Dine In" },
  { type: "PARCEL", label: "Parcel" },
  { type: "DELIVERY", label: "Delivery" },
];

export function OrderTypeSelector({
  value,
  onChange,
}: {
  value: OrderType | null;
  onChange: (type: OrderType) => void;
}) {
  return (
    <div
      style={{
        display: "flex",
        gap: 4,
        padding: 4,
        borderRadius: 10,
        background: "#1a1a1a",
        border: "1px solid #333",
        width: "fit-content",
      }}
    >
      {ORDER_TYPES.map(({ type, label }) => {
        const active = value === type;

        return (
          <button
            key={type}
            onClick={() => onChange(type)}
            style={{
              padding: "8px 16px",
              borderRadius: 8,
              border: "none",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 500,
              background: active ? "#3b82f6" : "transparent",
              color: active ? "#fff" : "#aaa",
              transition: "all 0.15s ease",
            }}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}