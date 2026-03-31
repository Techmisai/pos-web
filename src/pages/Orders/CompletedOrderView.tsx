import React, { useEffect } from "react";
import { useOrderStore, useTableStore } from "@/store";
import { useBillingStore } from "@/store/billing.store";
import { useMenuStore } from "@/store/menu.store";
import { getMenuNameById } from "@/helper/menuLookup";
import { ArrowLeft, Receipt } from "lucide-react";
import { useSettingsStore } from "@/store/settings.store";

/* =========================
   COMPLETED ORDER VIEW
========================= */
export function CompletedOrderView({
    setViewingHistory
  }: {
    setViewingHistory: (v: boolean) => void;
  }) {
  const { order, items, reset: resetOrder } = useOrderStore();
  const { bill, reset: resetBilling } = useBillingStore();
  const { reset: resetTable } = useTableStore();
  const { items: menuItems, loadMenus } = useMenuStore();
  const { gst, loadGst } = useSettingsStore();

  useEffect(() => {
    if (menuItems.length === 0) loadMenus();
    loadGst();
  }, []);

  if (!order || !bill) return null;

  return (
    <div
      className="completed-wrapper"
      style={{
        display: "flex",
        justifyContent: "center",
      }}
    >
      <div
        className="completed-container"
        style={{
          width: "100%",
          maxWidth: "100%",
          background: "var(--bg-primary)",
          padding: 18,
          display: "flex",
          flexDirection: "column",
          gap: 16,
        }}
      >
        {/* BACK */}
        <button
          className="back-btn"
          onClick={() => {
            resetOrder();
            resetBilling();
            resetTable();
            setViewingHistory(false);
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 14px",
            background: "transparent",
            border: "1px solid var(--accent-warning)",
            borderRadius: 8,
            color: "var(--text-primary)",
            cursor: "pointer",
            fontSize: 14,
            width: "fit-content",
          }}
        >
          <ArrowLeft size={16} />
          Back to orders
        </button>

        {/* HEADER */}
        <div
          className="card header-card"
          style={{
            background: "var(--bg-card)",
            borderRadius: 12,
            padding: 16,
            display: "flex",
            gap: 14,
          }}
        >
          <Receipt size={24} color="var(--text-primary)" />
          <div>
            <h3 style={{ margin: 0, fontSize: 17, color: "var(--text-primary)" }}>
              Completed Order
            </h3>
            <div className="muted" style={{ fontSize: 13, color: "var(--text-secondary)" }}>
              ID:{" "}
              <a
                href={`http://localhost:3000/order/${order.id}/receipt`}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  color: "var(--accent-primary)",
                  textDecoration: "underline",
                  cursor: "pointer",
                }}
              >
                {order.id}
              </a>
            </div>
            <div className="muted" style={{ fontSize: 13, color: "var(--text-secondary)" }}>
              {order.orderType} ·{" "}
              {new Date(order.createdAt).toLocaleString()}
            </div>
          </div>
        </div>

        {/* ITEMS */}
        <div
          className="card items-card"
          style={{
            background: "var(--bg-secondary)",
            borderRadius: 12,
            padding: 14,
            maxHeight: 300,
            overflowY: "auto",
          }}
        >
          {items.map((i) => (
            <div
              key={i.id}
              className="row"
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px 0",
                borderBottom: "1px dashed var(--border-dark)",
              }}
            >
              <div>
                <div
                  className="item-name"
                  style={{ fontWeight: 600, fontSize: 14, color: "var(--text-primary)" }}
                >
                  {getMenuNameById(i.menuItemId)}
                </div>
                <div
                  className="muted"
                  style={{ fontSize: 12, color: "var(--text-secondary)" }}
                >
                  ₹{i.price} × {i.qty}
                </div>
              </div>
              <strong style={{ color: "var(--text-primary)" }}>₹{i.price * i.qty}</strong>
            </div>
          ))}
        </div>

        {/* BILL SUMMARY */}
        <div
          className="bill-card"
          style={{
            background: "var(--bg-card)",
            borderRadius: 12,
            padding: 16,
          }}
        >
          <BillRow label="Subtotal" value={bill.subtotal} />

          {gst.enabled && (
            <BillRow
              label={`GST (${gst.rate}%)`}
              value={bill.gstAmount}
            />
          )}

          <div
            className="bill-divider"
            style={{
              height: 1,
              background: "var(--border-dark)",
              margin: "12px 0",
            }}
          />

          <BillRow
            label="TOTAL"
            value={bill.total}
            total
          />
        </div>
      </div>
    </div>
  );
}

/* =========================
   BILL ROW
========================= */
function BillRow({
  label,
  value,
  total,
}: {
  label: string;
  value: number;
  total?: boolean;
}) {
  return (
    <div
      className={`bill-row ${total ? "total" : ""}`}
      style={{
        display: "flex",
        justifyContent: "space-between",
        fontSize: total ? 17 : 14,
        fontWeight: total ? 700 : 500,
        color: total ? "var(--accent-success)" : "var(--text-primary)",
        marginTop: total ? 6 : 0,
      }}
    >
      <span>{label}</span>
      <span>₹{value}</span>
    </div>
  );
}