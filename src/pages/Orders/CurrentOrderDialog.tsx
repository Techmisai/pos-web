import React from "react";
import { useOrderStore, useMenuStore } from "@/store";

interface Props {
  onClose: () => void;
}

export function CurrentOrderDialog({ onClose }: Props) {
  const { items } = useOrderStore();
  const { items: menuItems } = useMenuStore();

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.6)",
        zIndex: 5000,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: 420,
          maxHeight: "80vh",
          background: "#1e1e1e",
          borderRadius: 10,
          padding: 16,
          overflow: "auto",
        }}
      >
        <h3 style={{ marginBottom: 12 }}>Current Order</h3>

        {items.map((i) => {
          const menu = menuItems.find(
            (m) => m.id === i.menuItemId
          );

          return (
            <div
              key={i.id}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "6px 0",
                borderBottom: "1px solid #333",
              }}
            >
              <span>{menu?.name ?? "Item"}</span>
              <span>× {i.qty}</span>
            </div>
          );
        })}

        <button
          onClick={onClose}
          style={{
            marginTop: 16,
            width: "100%",
            padding: "10px",
            background: "#444",
            border: "none",
            color: "#fff",
            cursor: "pointer",
          }}
        >
          Close
        </button>
      </div>
    </div>
  );
}