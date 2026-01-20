import React, { useEffect } from "react";
import { useMenuStore, useOrderStore } from "@/store";
import { useBillingStore } from "@/store/billing.store";
import { useTableStore } from "@/store/table.store";
import { BillingPanel } from "./BillingPanel";

export function OrderPanel() {
  const {
    order,
    items: orderItems,
    activeOrders,
    loadActiveOrders,
    cancelOrder,
    reset: resetOrder,
  } = useOrderStore();

  const { items: menuItems } = useMenuStore();
  const { updateItemQty } = useOrderStore();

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

  const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const isLocked = !!bill || order.status === "COMPLETED" || order.status === "CANCELLED";

  useEffect(() => {
    if (!selectedTable && !order) {
      loadActiveOrders();
    }
  }, [selectedTable, order]);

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
        {/* ───────── NO TABLE SELECTED → SHOW ACTIVE ORDERS ───────── */}
        {/* {!selectedTable && !order && (
          <>
            <h3>Recent Orders (Today)</h3>

            {activeOrders.length === 0 && (
              <p>No recent orders</p>
            )}

            {activeOrders.map((o) => (
              <div
                key={o.id}
                style={{
                  padding: 10,
                  borderBottom: "1px solid #333",
                }}
              >
                <strong>
                  {o.orderType}
                  {o.tableNo && ` — Table ${o.tableNo}`}
                </strong>
                <br />
                <small>
                  {formatTime(o.createdAt)} · {o.status}
                </small>
              </div>
            ))}
          </>
        )} */}

        {/* ───────── TABLE SELECTED → SHOW CURRENT ORDER ───────── */}
        {order && (
          <>
            <h3>Current Order</h3>
            {orderItems.map((i) => {
              const menuItem = menuItems.find(
                (m) => m.id === i.menuItemId
              );
              return (
                <div
                  key={i.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    marginBottom: 6,
                  }}
                >
                  <button
                    disabled={isLocked}
                    onClick={() => updateItemQty(i.id, -1)}
                    style={{ width: 28 }}
                  >
                    −
                  </button>

                  <div style={{ flex: 1 }}>
                    {menuItem?.name ?? "Item"}
                  </div>

                  <strong>× {i.qty}</strong>

                  <button
                    disabled={isLocked}
                    onClick={() => updateItemQty(i.id, +1)}
                    style={{ width: 28 }}
                  >
                    +
                  </button>
                </div>
              );
            })}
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
                  resetBilling();
                }
                else {
                  await cancelOrder(reason);
                  resetOrder();
                  resetBilling();
                  resetTable();
                }

                await loadTables();
              }}
              style={{ marginTop: 12 }}
            >
              {bill ? "Cancel Bill" : "Cancel Order"}
            </button>
          </>
        )}
      </div>

      {/* ───────── BILLING PANEL (ONLY RELEVANT INSIDE TABLE) ───────── */}
      {order && (
        <div
          style={{
            borderTop: "1px solid #666",
            paddingTop: 12,
            marginTop: 12,
          }}
        >
          <BillingPanel />
        </div>
      )}
    </div>
  );
}