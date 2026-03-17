import React, { useEffect } from "react";
import { OrderType } from "@/domain";

const ORDER_TYPES: {
  type: OrderType;
  label: string;
}[] = [
  { type: "QO", label: "Quick Order" },
  { type: "DINE_IN", label: "Dine In" },
  // { type: "DELIVERY", label: "Delivery" },
];

export function OrderTypeSelector({
  value,
  onChange,
}: {
  value: OrderType | null;
  onChange: (type: OrderType) => void;
}) {

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key === "1") {
        onChange("QO");
      }

      if (e.key === "2") {
        onChange("DINE_IN");
      }

      // if (e.key === "3") {
      //   onChange("DELIVERY");
      // }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onChange]);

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
      {ORDER_TYPES.map(({ type, label }, index) => {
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
            {/* {index + 1}. {label} */}
            {label}
          </button>
        );
      })}
    </div>
  );
}