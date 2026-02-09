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

  const { bill, reset: resetBilling } = useBillingStore();

  const {
    selectedTable,
    loadTables,
    reset: resetTable,
  } = useTableStore();

  const isLocked =
    order?.status === "COMPLETED" ||
    order?.status === "CANCELLED";

  useEffect(() => {
    if (!selectedTable && !order) {
      loadActiveOrders();
    }
  }, [selectedTable, order, loadActiveOrders]);

  if (!order) return null;

  return (
    <div
        className="order-panel-advanced"
        style={{
          flex: bill ? 1 : "0 0 340px",
          width: bill ? "auto" : 340,
        }}
      >

      {/* =================================================
          BILL GENERATED → ONLY BILLING (CANCEL BILL INSIDE)
         ================================================= */}
      {bill && <BillingPanel />}

      {/* =================================================
          NO BILL → NORMAL ORDER FLOW
         ================================================= */}
      {!bill && (
        <>
          {/* ===== HEADER ===== */}
          <div className="order-panel-header">

            <div>
              <h3 className="order-panel-title">
                Current Order (#{order.id.slice(-5)})
              </h3>
              <div className="order-panel-sub">
                Items: {orderItems.length}
                {sentToKitchen && (
                  <span className="order-badge-success">
                    Sent to Kitchen
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* ===== ITEMS ===== */}
          <div className="order-panel-items pos-scroll">
            {orderItems.length === 0 && (
              <div className="order-empty">
                No items added yet
              </div>
            )}

            {orderItems.map((i) => {
              const menuItem = menuItems.find(
                (m) => m.id === i.menuItemId
              );

              return (
                <div
                  key={i.id}
                  className={`order-item-advanced ${
                    isLocked ? "locked" : ""
                  }`}
                >
                  <div className="order-item-name">
                    {menuItem?.name ?? "Item"}
                  </div>

                  <div className="order-item-controls">
                    
                    <div className="order-qty">
                      × {i.qty}
                    </div>
                    
                    <button
                      className="qty-btn"
                      disabled={isLocked}
                      onClick={() =>
                        updateItemQty(i.id, -1)
                      }
                    >
                      −
                    </button>

                    <button
                      className="qty-btn"
                      disabled={isLocked}
                      onClick={() =>
                        updateItemQty(i.id, +1)
                      }
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ===== ACTION BAR ===== */}
          <div className="order-panel-actions">
            <button
              className={`order-primary-btn ${
                sentToKitchen ? "sent" : ""
              }`}
              disabled={
                sentToKitchen ||
                orderItems.length === 0 ||
                isLocked
              }
              onClick={async () => {
                const ok = window.confirm(
                  "Send this order to kitchen?"
                );
                if (!ok) return;
                await sendToKitchen();
              }}
            >
              {sentToKitchen
                ? "✓ Sent to Kitchen"
                : "Send to Kitchen"}
            </button>

            <button
              className="order-danger-btn"
              onClick={async () => {
                const reason = window.prompt(
                  "Cancel order reason?"
                );
                if (!reason) return;

                await cancelOrder(reason);
                resetOrder();
                resetBilling();
                resetTable();
                await loadTables();
              }}
            >
              Cancel Order
            </button>
          </div>

          {/* ===== BILLING (GENERATE BILL) ===== */}
          <div className="order-panel-billing">
            <BillingPanel />
          </div>
        </>
      )}
    </div>
  );
}