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

    for (const item of orderItems) {
      const key = [
        item.menuItemId,
        item.price,
        item.priceSource
      ].join("|");

      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(item);
    }

    return Array.from(map.entries()).map(([key, rows]) => {
      const totalQty = rows.reduce((s, r) => s + r.qty, 0);
      return {
        key,
        rows,
        qty: totalQty,
        representative: rows[0],
      };
    });
  }, [orderItems]);

  return (
    <div
      className="order-panel-advanced"
      style={{
        flex: bill ? 1 : "0 0 400px",
        width: bill ? "auto" : 400,
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        borderLeft: "1px solid #1f2937",
        background: "#020617"
      }}
    >
      {/* HEADER */}

      <div
        style={{
          padding: "14px 16px",
          borderBottom: "1px solid #1f2937",
          background: "#020617"
        }}
      >
        <h3 style={{ margin: 0 }}>
          Order #{order.id.slice(0, 6)}
        </h3>

        <div style={{ fontSize: 12, opacity: 0.7 }}>
          {order.qoType ? order.qoType : order.orderType}
        </div>
      </div>

      {/* ITEMS */}

      <div
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "12px",
          display: "flex",
          flexDirection: "column",
          gap: 10
        }}
      >
        {groupedItems.length === 0 && (
          <div
            style={{
              textAlign: "center",
              opacity: 0.6,
              paddingTop: 30
            }}
          >
            No items yet
          </div>
        )}

        {groupedItems.map((g) => {
          const i = g.representative;
          const menuItem = menuItems.find(
            (m) => m.id === i.menuItemId
          );

          return (
            <div
              key={g.key}
              style={{
                padding: 12,
                borderRadius: 10,
                background: "#111827",
                border: "1px solid #1f2937",
                display: "flex",
                flexDirection: "column",
                gap: 6
              }}
            >
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 14
                }}
              >
                #{menuItem?.serialNo ?? "00"} - {menuItem?.name}
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center"
                }}
              >
                <div
                  style={{
                    fontSize: 13,
                    color: "#22c55e"
                  }}
                >
                  ₹{i.price}
                </div>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6
                  }}
                >
                  <button
                    disabled={isLocked}
                    onClick={() => {
                      const last = g.rows[g.rows.length - 1];
                      updateItemQty(last.id, -1);
                    }}
                    style={qtyBtn}
                  >
                    −
                  </button>

                  <div
                    style={{
                      width: 32,
                      textAlign: "center",
                      fontWeight: 700
                    }}
                  >
                    {g.qty}
                  </div>

                  <button
                    disabled={isLocked}
                    onClick={() =>
                      updateItemQty(i.id, +1)
                    }
                    style={qtyBtn}
                  >
                    +
                  </button>

                  <button
                    disabled={isLocked}
                    onClick={async () => {
                      await Promise.all(
                        g.rows.map((r) => removeItem(r.id))
                      );
                    }}
                    style={removeBtn}
                  >
                    ✕
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ACTIONS */}

      <div
        style={{
          padding: 12,
          borderTop: "1px solid #1f2937",
          display: "flex",
          gap: 8
        }}
      >
        <button
          disabled={sentToKitchen || groupedItems.length === 0}
          onClick={async () => {
            const ok = window.confirm(
              "Send to kitchen?"
            );
            if (!ok) return;
            await sendToKitchen();
          }}
          style={sendBtn}
        >
          Send
        </button>

        <button
          disabled={groupedItems.length === 0}
          onClick={async () => {
            const ok = window.confirm(
              "Clear order?"
            );
            if (!ok) return;
            await clearOrderItems();
          }}
          style={clearBtn}
        >
          Clear
        </button>

        <button
          onClick={async () => {
            const reason = window.prompt(
              "Cancel reason?"
            );
            if (!reason) return;

            await cancelOrder(reason);

            resetOrder();
            resetBilling();
            resetTable();
            await loadTables();
          }}
          style={cancelBtn}
        >
          Cancel
        </button>
      </div>

      {/* BILLING */}

      <div
        style={{
          borderTop: "1px solid #1f2937"
        }}
      >
        <BillingPanel />
      </div>
    </div>
  );
}

const qtyBtn: React.CSSProperties = {
  width: 34,
  height: 34,
  borderRadius: 8,
  border: "1px solid #334155",
  background: "#020617",
  color: "#e5e7eb",
  fontSize: 16
};

const removeBtn: React.CSSProperties = {
  width: 34,
  height: 34,
  borderRadius: 8,
  border: "1px solid #7f1d1d",
  background: "#450a0a",
  color: "#fecaca",
  fontSize: 14
};

const sendBtn: React.CSSProperties = {
  flex: 1,
  padding: "10px",
  borderRadius: 10,
  border: "none",
  background: "#15803d",
  color: "#fff",
  fontWeight: 700
};

const clearBtn: React.CSSProperties = {
  flex: 1,
  padding: "10px",
  borderRadius: 10,
  border: "none",
  background: "#92400e",
  color: "#fff",
  fontWeight: 700
};

const cancelBtn: React.CSSProperties = {
  flex: 1,
  padding: "10px",
  borderRadius: 10,
  border: "none",
  background: "#991b1b",
  color: "#fff",
  fontWeight: 700
};