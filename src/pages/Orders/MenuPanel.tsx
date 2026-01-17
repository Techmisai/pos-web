import React, { useEffect } from "react";
import { useMenuStore, useOrderStore } from "@/store";

export function MenuPanel() {
  const { items, loadMenu } = useMenuStore();
  const { addItem, order } = useOrderStore();

  useEffect(() => {
    loadMenu().catch(() => {
      console.warn("Menu load failed – offline mode");
    });
  }, []);

  const handleAdd = async (id: string) => {
    if (!order) {
      console.warn("No active order. Select table first.");
      return;
    }

    try {
      await addItem(id, 1);
    }
    catch {
      alert("Order action failed");
    }
  };

  return (
    <div style={{ flex: 2, padding: 16 }}>
      <h3>Menu</h3>

      {items.length === 0 && <p>No menu loaded</p>}

      {items.map((i) => (
        <button
          key={i.id}
          disabled={!i.isEnabled}
          onClick={() => handleAdd(i.id)}
        >
          {i.name} – ₹{i.price}
        </button>
      ))}
    </div>
  );
}