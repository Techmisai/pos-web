import React from "react";
import { useBillingStore, useOrderStore, useTableStore } from "@/store";

export function CancelledOrderView() {
  const { order } = useOrderStore();
  const { reset: resetOrder } = useOrderStore();
  const { reset: resetBilling } = useBillingStore();
  const { reset: resetTable } = useTableStore();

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

      <button
          className="order-back-link"
          onClick={() => {
            resetOrder();
            resetBilling();
            resetTable();
          }}
          style={{
            padding: "12px 12px",
            borderRadius: 8,
            width: "100%",
            border: "1px solid #fffb00",
            background: "transparent",
            color: "#e5e7eb",
            cursor: "pointer",
          }}
        >
          ← Back to orders
        </button>
    </div>
  );
}