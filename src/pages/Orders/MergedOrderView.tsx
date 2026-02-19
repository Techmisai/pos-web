import React from "react";
import { useOrderStore, useBillingStore, useTableStore } from "@/store";

export function MergedOrderView() {
  const { order, reset: resetOrder } = useOrderStore();
  const { reset: resetBilling } = useBillingStore();
  const { reset: resetTable } = useTableStore();

  if (!order) return null;

  const targetId = (order as any).mergedInto;

  return (
    <div style={{ flex: 2, padding: 16 }}>
      <h3>Merged Order</h3>

      <p>
        Order ID: <strong>{order.id}</strong>
      </p>

      {targetId && (
        <p>
          Merged Into:{" "}
          <strong style={{ color: "#22c55e" }}
        //   onClick={() => {
        //     useOrderStore.getState().loadOrderWithBill(targetId);
        //   }}
          >
            #{targetId.slice(0, 6)}
          </strong>
        </p>
      )}

      <p style={{ color: "#0284c7", fontWeight: 600 }}>
        This order was merged into another order.
      </p>

      <p style={{ opacity: 0.7 }}>
        Items and billing are now part of the target order.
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