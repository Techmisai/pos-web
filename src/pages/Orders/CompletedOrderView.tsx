import React, { useEffect } from "react";
import { useOrderStore, useTableStore } from "@/store";
import {
  useBillingStore,
  useSettingsStore,
} from "@/store/billing.store";
import { useMenuStore } from "@/store/menu.store";
import { getMenuNameById } from "@/helper/menuLookup";

/* =========================
   GST CALCULATION
========================= */
function computeGst(
  subtotal: number,
  gst: {
    enabled: boolean;
    percentage: number;
  }
) {
  if (!gst.enabled || gst.percentage <= 0) {
    return {
      gstAmount: 0,
      total: subtotal,
    };
  }

  const gstAmount = Math.round(
    (subtotal * gst.percentage) / 100
  );

  return {
    gstAmount,
    total: subtotal + gstAmount,
  };
}

/* =========================
   COMPLETED ORDER VIEW
========================= */
export function CompletedOrderView() {
  const { order, items, reset: resetOrder } = useOrderStore();
  const { bill, reset: resetBilling } = useBillingStore();
  const { reset: resetTable } = useTableStore();
  const { items: menuItems, loadMenus } = useMenuStore();

  const { gst, loadGst } = useSettingsStore();

  /* Load required data */
  useEffect(() => {
    if (menuItems.length === 0) loadMenus();
    loadGst();
  }, []);

  if (!order || !bill) return null;

  const { gstAmount, total } = computeGst(
    bill.subtotal,
    gst
  );

  return (
    <div className="completed-wrapper">
      <div className="completed-container">
        {/* BACK */}
        <button
          className="back-btn"
          onClick={() => {
            resetOrder();
            resetBilling();
            resetTable();
          }}
        >
          ← Back to orders
        </button>

        {/* HEADER */}
        <div className="card header-card">
          <h3>Completed Order</h3>
          <div className="muted">Order ID: {order.id}</div>
          <div className="muted">
            {order.orderType} ·{" "}
            {new Date(order.createdAt).toLocaleString()}
          </div>
        </div>

        {/* ITEMS (SCROLLABLE) */}
        <div className="card items-card">
          {items.map((i) => (
            <div key={i.id} className="row">
              <div>
                <div className="item-name">
                  {getMenuNameById(i.menuItemId)}
                </div>
                <div className="muted">
                  ₹{i.price} × {i.qty}
                </div>
              </div>
              <strong>₹{i.qty * i.price}</strong>
            </div>
          ))}
        </div>

        {/* BILL SUMMARY */}
        <div className="bill-card">
          <BillRow label="Subtotal" value={bill.subtotal} />

          {gst.enabled && (
            <BillRow
              label={`GST (${gst.percentage}%)`}
              value={gstAmount}
            />
          )}

          <div className="bill-divider" />

          <BillRow label="TOTAL" value={total} total />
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
    <div className={`bill-row ${total ? "total" : ""}`}>
      <span>{label}</span>
      <span>₹{value}</span>
    </div>
  );
}