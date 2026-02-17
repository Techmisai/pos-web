import React, { useEffect } from "react";
import { useOrderStore, useMenuStore } from "@/store";

interface Props {
  onClose: () => void;
}

export function CurrentOrderDialog({ onClose }: Props) {
  const { items } = useOrderStore();
  const { items: menuItems } = useMenuStore();

  useEffect(() => {
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, []);

  const rows = items.map((i) => {
    const menu = menuItems.find((m) => m.id === i.menuItemId);
    const name = menu?.name ?? "Item";
    const total = i.price * i.qty;

    return { ...i, name, total };
  });

  const grandTotal = rows.reduce((s, r) => s + r.total, 0);

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(3px)",
        zIndex: 5000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 440,
          maxHeight: "85vh",
          background: "#0f172a",
          borderRadius: 14,
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxShadow: "0 20px 60px rgba(0,0,0,.6)",
        }}
      >
        {/* HEADER */}
        <div
          style={{
            padding: "14px 16px",
            borderBottom: "1px solid #1f2937",
            fontWeight: 700,
            fontSize: 18,
            letterSpacing: ".04em",
          }}
        >
          Current Order
        </div>

        {/* ITEMS */}
        <div
          style={{
            overflowY: "auto",
            padding: "8px 12px",
            flex: 1,
          }}
        >
          {rows.length === 0 && (
            <div style={{ opacity: 0.6, textAlign: "center", padding: 20 }}>
              No items added
            </div>
          )}

          {rows.map((r) => (
            <div
              key={r.id}
              style={{
                padding: "10px 6px",
                borderBottom: "1px solid #1f2937",
              }}
            >
              <div
                style={{
                  fontSize: 15,
                  fontWeight: 500,
                  marginBottom: 4,
                }}
              >
                {r.name}
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 13,
                  opacity: 0.8,
                }}
              >
                <span>
                  ₹{r.price} × {r.qty}
                </span>
                <span style={{ fontWeight: 600 }}>
                  ₹{r.total.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* FOOTER */}
        <div
          style={{
            borderTop: "1px solid #1f2937",
            padding: "14px 16px",
            background: "#020617",
          }}
        >
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              fontWeight: 700,
              fontSize: 18,
              marginBottom: 10,
            }}
          >
            <span>Total</span>
            <span style={{ color: "#4ade80" }}>
              ₹{grandTotal.toFixed(2)}
            </span>
          </div>

          <button
            onClick={onClose}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: 8,
              background: "#1f2937",
              border: "1px solid #374151",
              color: "#fff",
              cursor: "pointer",
              fontWeight: 600,
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}