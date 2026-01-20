import React from "react";
import { useOrderStore } from "@/store";

export function CancelledOrderView() {
  const { order } = useOrderStore();

  if (!order) return null;

  return (
    <div style={{ flex: 2, padding: 16 }}>
      <h3>Cancelled Order</h3>

      <p>
        Order ID: {order.id}
      </p>

      <p style={{ color: "#c62828" }}>
        Status: CANCELLED
      </p>

      <p style={{ opacity: 0.6 }}>
        This order was cancelled and cannot be modified.
      </p>
    </div>
  );
}