import React, { useEffect } from "react";
import { useMenuStore, useOrderStore } from "@/store";
import { useBillingStore } from "@/store/billing.store";
import { useTableStore } from "@/store/table.store";
import { BillingPanel } from "./BillingPanel";
import { ChefHat, Trash2, XCircle } from "lucide-react";

export function OrderPanel() {
  const {
    order,
    items: orderItems,
    loadActiveOrders,
    cancelOrder,
    reset: resetOrder,
    updateItemQty,
    removeItem,
    clearOrderItems,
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
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
      }}
    >
      {/* ===============================
          BILL MODE
         =============================== */}
      {bill && (
        <div
          style={{
            flex: 1,
            minHeight: 0,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <BillingPanel />
        </div>
      )}

      {/* ===============================
          NORMAL ORDER FLOW
         =============================== */}
      {!bill && (
        <>
          {/* ===== HEADER ===== */}
          <div className="order-panel-header">
            <div>
              <h3 className="order-panel-title">
                Current Order ({order?.id ? `#${order.id.slice(0, 6)}` : "-"})
              </h3>

              <div className="order-panel-sub">
                {order.qoType ? order.qoType : order.orderType} - Items: {orderItems.length}
                {sentToKitchen && (
                  <span className="order-badge-success">
                    Sent to Kitchen
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* ===== SCROLLABLE ITEMS ===== */}
          <div
            className="order-panel-items"
            style={{
              flex: 1,
              overflowY: "auto",
              minHeight: 0,
            }}
          >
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
                    #{menuItem?.serialNo ?? "00"} - {menuItem?.name ?? "Item"}
                  </div>

                  <div className="order-item-controls">
                    {/* REMOVE */}
                    <button
                      className="remove-btn"
                      disabled={isLocked || sentToKitchen}
                      onClick={async () => {
                        // const ok = window.confirm(
                        //   "Remove this item?"
                        // );
                        // if (!ok) return;
                        await removeItem(i.id);
                      }}
                    >
                      ✕
                    </button>

                    {/* QTY */}
                    <div className="order-qty">
                      × {i.qty}
                    </div>

                    {/* DECREASE */}
                    <button
                      className="qty-btn"
                      disabled={isLocked || sentToKitchen}
                      onClick={() =>
                        updateItemQty(i.id, -1)
                      }
                    >
                      −
                    </button>

                    {/* INCREASE */}
                    <button
                      className="qty-btn"
                      disabled={isLocked || sentToKitchen}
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
          <div
            className="order-panel-actions"
            style={{
              display: "flex",
              gap: 10,
              padding: 12,
            }}
          >
            {/* SEND */}
            <button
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
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "10px 12px",
                borderRadius: 10,
                border: "none",
                background: sentToKitchen
                  ? "linear-gradient(145deg,#064e3b,#065f46)"
                  : "linear-gradient(145deg,#166534,#15803d)",
                color: "#fff",
                fontWeight: 600,
                cursor: "pointer",
                opacity:
                  sentToKitchen ||
                  orderItems.length === 0 ||
                  isLocked
                    ? 0.5
                    : 1,
              }}
            >
              <ChefHat size={18} />
              {sentToKitchen ? "Sent" : "Send"}
            </button>

            {/* CLEAR */}
            <button
              disabled={
                orderItems.length === 0 ||
                isLocked ||
                sentToKitchen
              }
              onClick={async () => {
                const ok = window.confirm(
                  "Clear all items from this order?"
                );
                if (!ok) return;
                await clearOrderItems();
              }}
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "10px 12px",
                borderRadius: 10,
                border: "none",
                background:
                  "linear-gradient(145deg,#78350f,#92400e)",
                color: "#fff",
                fontWeight: 600,
                cursor: "pointer",
                opacity:
                  orderItems.length === 0 ||
                  isLocked ||
                  sentToKitchen
                    ? 0.5
                    : 1,
              }}
            >
              <Trash2 size={18} />
              Clear
            </button>

            {/* CANCEL */}
            <button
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
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "10px 12px",
                borderRadius: 10,
                border: "none",
                background:
                  "linear-gradient(145deg,#7f1d1d,#991b1b)",
                color: "#fff",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <XCircle size={18} />
              Cancel
            </button>
          </div>

          {/* ===== BILLING PREVIEW ===== */}
          <div className="order-panel-billing">
            <BillingPanel />
          </div>
        </>
      )}
    </div>
  );
}