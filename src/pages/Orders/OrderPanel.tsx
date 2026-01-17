import React from "react";
import { useMenuStore, useOrderStore } from "@/store";
import { useBillingStore } from "@/store/billing.store";
import { useTableStore } from "@/store/table.store";
import { BillingPanel } from "./BillingPanel";

export function OrderPanel() {
  const { order, items: orderItems, cancelOrder, reset: resetOrder } =
    useOrderStore();

  const { items: menuItems } = useMenuStore();

  const {
    bill,
    cancelBill,
    reset: resetBilling,
  } = useBillingStore();

  const {
    selectedTable,
    setStatus,
    loadTables,
    reset: resetTable,
  } = useTableStore();

  return (
    <div
      style={{
        flex: 1,
        padding: 16,
        display: "flex",
        flexDirection: "column",
        borderLeft: "1px solid #444",
      }}
    >
      <div style={{ flex: 1, overflowY: "auto" }}>
        <h3>Current Order</h3>

        {!order && <p>No active order</p>}

        {orderItems.map((i) => {
          const menuItem = menuItems.find(
            (m) => m.id === i.menuItemId
          );

          return (
            <div key={i.id}>
              {menuItem?.name ?? "Item"} × {i.qty}
            </div>
          );
        })}

        {order && selectedTable && (
          <button
            onClick={async () => {
              const reason = prompt(
                bill
                  ? "Cancel bill reason?"
                  : "Cancel order reason?"
              );
              if (!reason) return;

              if (bill) {
                await cancelBill(reason);
                await setStatus(selectedTable.id, "CLEANING");
              }
              else {
                await cancelOrder(reason);
                await setStatus(selectedTable.id, "FREE");
              }

              await loadTables();
              resetOrder();
              resetBilling();
              resetTable();
            }}
            style={{ marginTop: 12 }}
          >
            {bill ? "Cancel Bill" : "Cancel Order"}
          </button>
        )}
      </div>

      {/* ───── BILLING PANEL ───── */}
      <div
        style={{
          borderTop: "1px solid #666",
          paddingTop: 12,
          marginTop: 12,
        }}
      >
        <BillingPanel />
      </div>
    </div>
  );
}