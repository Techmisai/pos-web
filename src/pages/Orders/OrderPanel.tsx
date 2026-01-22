import React, { useEffect } from "react";
import { useMenuStore, useOrderStore } from "@/store";
import { useBillingStore } from "@/store/billing.store";
import { useTableStore } from "@/store/table.store";
import { BillingPanel } from "./BillingPanel";

export function OrderPanel() {
  const {
    order,
    items: orderItems,
    loadActiveOrders,
    cancelOrder,
    reset: resetOrder,
    updateItemQty,
    sendToKitchen,
    sentToKitchen,
  } = useOrderStore();

  const { items: menuItems } = useMenuStore();

  const {
    bill,
    cancelBill,
    reset: resetBilling,
  } = useBillingStore();

  const {
    selectedTable,
    loadTables,
    reset: resetTable,
  } = useTableStore();

  const isLocked =
    !!bill ||
    order?.status === "COMPLETED" ||
    order?.status === "CANCELLED";

  const showInlineOrder = order && !bill;

  useEffect(() => {
    if (!selectedTable && !order) {
      loadActiveOrders();
    }
  }, [selectedTable, order]);

  if (!order) return null;

  return (
    <div className="order-container-fixed">
      {/* ===============================
          CURRENT ORDER (SCROLLABLE)
      =============================== */}
      <div className="order-scroll-flex pos-scroll">
        {showInlineOrder && (
          <>
            <h3 className="order-title">Current Order</h3>

            {orderItems.map((i) => {
              const menuItem = menuItems.find(
                (m) => m.id === i.menuItemId
              );

              return (
                <div key={i.id} className="order-item">
                  <button
                    className="qty-btn"
                    disabled={isLocked}
                    onClick={() => updateItemQty(i.id, -1)}
                  >
                    −
                  </button>

                  <div className="order-item-name">
                    {menuItem?.name ?? "Item"}
                  </div>

                  <div className="order-qty">× {i.qty}</div>

                  <button
                    className="qty-btn"
                    disabled={isLocked}
                    onClick={() => updateItemQty(i.id, +1)}
                  >
                    +
                  </button>
                </div>
              );
            })}
          </>
        )}
      </div>

      {/* ===============================
          ORDER ACTIONS (FIXED)
      =============================== */}
      <div
        className="order-actions-fixed"
        style={{ display: "flex", gap: 10 }}
      >
        {/* SEND TO KITCHEN (only if NO bill) */}
        {!bill && (
          <button
            disabled={
              sentToKitchen ||
              orderItems.length === 0 ||
              isLocked
            }
            onClick={async () => {
              const ok = confirm(
                "Send this order to kitchen?"
              );
              if (!ok) return;

              await sendToKitchen();
            }}
            style={{
              flex: 1,
              padding: "12px",
              borderRadius: 10,
              fontWeight: 700,
              background: sentToKitchen
                ? "#14532d"
                : "#16a34a",
              color: "#fff",
              cursor: sentToKitchen
                ? "not-allowed"
                : "pointer",
            }}
          >
            {sentToKitchen
              ? "✓ Sent to Kitchen"
              : "Send to Kitchen"}
          </button>
        )}

        {/* CANCEL */}
        <button
          className="order-cancel-btn"
          style={{ flex: 1 }}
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
            } else {
              await cancelOrder(reason);
              resetOrder();
              resetBilling();
              resetTable();
            }

            await loadTables();
          }}
        >
          {bill ? "Cancel Bill" : "Cancel Order"}
        </button>
      </div>

      {/* ===============================
          BILLING (STICKY / FIXED)
      =============================== */}
      <div className="order-billing-sticky">
        <BillingPanel />
      </div>
    </div>
  );
}