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
  const { selectedTable, loadTables, reset: resetTable } = useTableStore();
  const { premiumMode, setPremiumMode, selfServiceMode } = useOrderStore();

  const isLocked =
    order?.status === "COMPLETED" ||
    order?.status === "CANCELLED";

  useEffect(() => {
    if (!selectedTable && !order) {
      loadActiveOrders();
    }
  }, [selectedTable, order, loadActiveOrders]);

  if (!order) return null;

  const groupedItems = React.useMemo(() => {
    const map = new Map<string, typeof orderItems>();
    const latestIndex = new Map<string, number>();

    orderItems.forEach((item, index) => {
      const key = [
        item.menuItemId,
        item.price,
        item.priceSource
      ].join("|");

      if (!map.has(key)) map.set(key, []);

      map.get(key)!.push(item);

      latestIndex.set(key, index);
    });

    const grouped = Array.from(map.entries()).map(([key, rows]) => {
      const totalQty = rows.reduce((s, r) => s + r.qty, 0);

      return {
        key,
        rows,
        qty: totalQty,
        representative: rows[0],
        latestIndex: latestIndex.get(key) ?? 0
      };
    });

    grouped.sort((a, b) => b.latestIndex - a.latestIndex);

    return grouped;
  }, [orderItems]);

  useEffect(() => {
    if (!order) return;

    if (
      order.orderType === "DINE_IN" &&
      selectedTable?.isPremium
    ) {
      setPremiumMode(true);
    }
  }, [order?.id, selectedTable]);

  return (
    <div
      className="order-panel-advanced"
      style={{
        flex: bill ? 1 : "0 0 460px",
        width: bill ? "auto" : 460,
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        borderLeft:
          order?.qoType === "PARCEL"
            ? "4px solid #f97316"
            : order?.qoType === "REGULAR"
            ? "4px solid #22c55e"
            : order?.qoType === "DINE_IN"
            ? "4px solid #3b82f6"
            : "1px solid #1f2937",

        background: "#020617",
      }}
    >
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

      {!bill && (
        <>
          {/* HEADER */}
          <div
            className="order-panel-header"
            style={{
              padding: "14px 16px",
              borderBottom: "1px solid #1f2937",
              background: "#020617",
            }}
          >
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <h3 className="order-panel-title" style={{ margin: 0 }}>
                  Current Order ({order?.id ? `#${order.id.slice(0, 6)}` : "-"})
                </h3>

                {!(order?.orderType === "QO" && order?.qoType === "PARCEL") && (
                  <>
                    {premiumMode && (
                      <span
                        style={{
                          padding: "2px 8px",
                          borderRadius: 6,
                          background: "#1d4ed8",
                          color: "#fff",
                          fontSize: 11,
                          fontWeight: 700
                        }}
                      >
                        PREMIUM
                      </span>
                    )}

                    {selfServiceMode && (
                      <span
                        style={{
                          padding: "2px 8px",
                          borderRadius: 6,
                          background: "#f07a0c",
                          color: "#fff",
                          fontSize: 11,
                          fontWeight: 700
                        }}
                      >
                        SELF
                      </span>
                    )}
                  </>
                )}
              </div>

              <div
                className="order-panel-sub"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  marginTop: 4
                }}
              >
                <span
                  style={{
                    padding: "2px 8px",
                    borderRadius: 6,
                    fontSize: 11,
                    fontWeight: 700,
                    background:
                      order?.qoType === "PARCEL"
                        ? "#7c2d12"
                        : order?.qoType === "REGULAR"
                        ? "#14532d"
                        : order?.qoType === "DINE_IN"
                        ? "#1e3a8a"
                        : "#1f2937",
                    color: "#fff"
                  }}
                >
                  {order.qoType ? order.qoType : order.orderType}
                </span>

                <span style={{ opacity: 0.75 }}>
                  Items: {groupedItems.length}
                </span>

                {sentToKitchen && (
                  <span className="order-badge-success">
                    Sent to Kitchen
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* ITEMS */}
          <div
            className="order-panel-items"
            style={{
              flex: 1,
              overflowY: "auto",
              minHeight: 0,
              padding: "16px",
              display: "flex",
              flexDirection: "column",
              gap: "8px",
            }}
          >
            {groupedItems.length === 0 && (
              <div className="order-empty">
                No items added yet
              </div>
            )}

            {groupedItems.map((g) => {
              const i = g.representative;
              const menuItem = menuItems.find((m) => m.id === i.menuItemId);

              return (
                <div
                  key={g.key}
                  className={`order-item-advanced ${isLocked ? "locked" : ""}`}
                  style={{
                    padding: "10px 12px",
                    borderRadius: 10,
                    background: "#0f172a",
                    border: "1px solid #1f2937",
                  }}
                >
                  <div className="order-item-name">
                    #{menuItem?.serialNo ?? "00"} - {menuItem?.name ?? "Item"}

                    {i.priceSource === "PARCEL" && (
                      <span style={{
                        marginLeft: 6,
                        padding: "1px 6px",
                        borderRadius: 6,
                        fontSize: 11,
                        background: "#92400e",
                        color: "#fff"
                      }}>
                        P
                      </span>
                    )}

                    {i.priceSource === "PREMIUM" && (
                      <span style={{
                        marginLeft: 6,
                        padding: "1px 6px",
                        borderRadius: 6,
                        fontSize: 11,
                        background: "#1d4ed8",
                        color: "#fff"
                      }}>
                        ★
                      </span>
                    )}

                    {i.priceSource === "SELF_SERVICE" && (
                      <span
                        style={{
                          marginLeft: 6,
                          padding: "1px 6px",
                          borderRadius: 6,
                          fontSize: 11,
                          background: "#065f46",
                          color: "#fff"
                        }}
                      >
                        S
                      </span>
                    )}
                  </div>

                  <div className="order-item-controls">
                    <button
                      className="remove-btn"
                      disabled={isLocked}
                      onClick={async () => {
                        await Promise.all(g.rows.map(r => removeItem(r.id)));
                      }}
                    >
                      ✕
                    </button>

                    <div className="order-qty">
                      × {g.qty}
                    </div>

                    <button
                      className="qty-btn"
                      disabled={isLocked}
                      onClick={() => {
                        const last = g.rows[g.rows.length - 1];
                        updateItemQty(last.id, -1);
                      }}
                    >
                      −
                    </button>

                    <button
                      className="qty-btn"
                      disabled={isLocked}
                      onClick={() => updateItemQty(i.id, +1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* ACTIONS */}
          <div
            className="order-panel-actions"
            style={{
              display: "flex",
              gap: 10,
              padding: 12,
            }}
          >
            <button
              disabled={sentToKitchen || groupedItems.length === 0 || isLocked}
              onClick={async () => {
                const ok = window.confirm("Send this order to kitchen?");
                if (!ok) return;
                await sendToKitchen();
              }}
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "12px 12px",
                borderRadius: 10,
                border: "none",
                background: sentToKitchen
                  ? "linear-gradient(145deg,#064e3b,#065f46)"
                  : "linear-gradient(145deg,#166534,#15803d)",
                color: "#fff",
                fontWeight: 600,
                cursor: "pointer",
                opacity: sentToKitchen || groupedItems.length === 0 || isLocked ? 0.5 : 1,
              }}
            >
              <ChefHat size={18} />
              {sentToKitchen ? "Sent" : "Send"}
            </button>

            <button
              disabled={groupedItems.length === 0 || isLocked}
              onClick={async () => {
                const ok = window.confirm("Clear all items from this order?");
                if (!ok) return;
                await clearOrderItems();
              }}
              style={{
                flex: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "12px 12px",
                borderRadius: 10,
                border: "none",
                background: "linear-gradient(145deg,#78350f,#92400e)",
                color: "#fff",
                fontWeight: 600,
                cursor: "pointer",
                opacity: groupedItems.length === 0 || isLocked ? 0.5 : 1,
              }}
            >
              <Trash2 size={18} />
              Clear
            </button>

            <button
              onClick={async () => {
                const reason = window.prompt("Cancel order reason?");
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
                padding: "12px 12px",
                borderRadius: 10,
                border: "none",
                background: "linear-gradient(145deg,#7f1d1d,#991b1b)",
                color: "#fff",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <XCircle size={18} />
              Cancel
            </button>
          </div>

          <div className="order-panel-billing">
            <BillingPanel />
          </div>
        </>
      )}
    </div>
  );
}