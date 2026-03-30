import React from "react";
import { useBillingStore, useOrderStore, useTableStore } from "@/store";

export default function ShortcutBar() {
  const items = useOrderStore((s) => s.items);
  const sendToKitchen = useOrderStore((s) => s.sendToKitchen);
  const clearOrderItems = useOrderStore((s) => s.clearOrderItems);
  const cancelOrder = useOrderStore((s) => s.cancelOrder);
  const { reset: resetOrder } = useOrderStore();
  const { reset: resetBilling } = useBillingStore();
  const order = useOrderStore((s) => s.order);

  return (
    <div className="shortcut-bar">
      <div className="shortcut-actions">
        <button
          className="shortcut-btn primary"
          disabled={items.length === 0}
          onClick={async () => {
            if (!order || items.length === 0) return;
            const ok = window.confirm("Send to kitchen?");
            if (!ok) return;

            await sendToKitchen();
            await useOrderStore.getState().loadOrderWithBill(order.id);
            await useOrderStore.getState().loadActiveOrders();
          }}
        >
          <span className="key">/</span>
          <span>Send</span>
        </button>

        <button
          className="shortcut-btn"
          onClick={async () => {
            const ok = window.confirm("Clear all items?");
            if (!ok) return;
            await clearOrderItems();
          }}
        >
          <span className="key">-</span>
          <span>Clear</span>
        </button>

        <button
          className="shortcut-btn danger"
          onClick={async () => {
            if (!order) return;
            const reason = window.prompt("Cancel reason?");
            if (!reason) return;

            await cancelOrder(reason);
            await useOrderStore.getState().loadActiveOrders();
          }}
        >
          <span className="key">Del</span>
          <span>Cancel</span>
        </button>

        <button
          className="shortcut-btn-b"
          onClick={async () => {
            resetOrder();
            resetBilling();
          }}
        >
          <span>Go back</span>
        </button>
      </div>

      <div className="shortcut-hints">
        <span><b className="hint-key">Enter</b> Move Next</span>
        <span><b className="hint-key">Esc</b> Go Back</span>
        <span><b className="hint-key">+</b> Price Mode</span>
        <span><b className="hint-key">.</b> Order Type</span>
      </div>
    </div>
  );
}