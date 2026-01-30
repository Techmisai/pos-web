import React, { useEffect } from "react";
import { useOrderStore } from "@/store";
import { useBillingStore } from "@/store/billing.store";
import { useMenuStore } from "@/store/menu.store";
import { getMenuNameById } from "@/helper/menuLookup";

export function CompletedOrderView() {
  const { order, items } = useOrderStore();
  const { bill } = useBillingStore();
  const { items: menuItems, loadMenus } = useMenuStore();

  useEffect(() => {
    if (menuItems.length === 0) {
      loadMenus();
    }
  }, []);

  if (!order) return null;

  const isExternalDelivery =
    order.orderType === "DELIVERY" &&
    order.source !== "POS";

  return (
    <div style={{ flex: 2, padding: 16 }}>
      <h3>Completed Order</h3>

      {/* External badge */}
      {isExternalDelivery && (
        <p style={{ fontSize: 12, opacity: 0.7 }}>
          Billed by {order.source}
        </p>
      )}

      {/* Items */}
      {items.map((i) => (
        <div key={i.id}>
          {getMenuNameById(i.menuItemId)} × {i.qty} — ₹
          {i.qty * i.price}
        </div>
      ))}

      {/* POS Bill only */}
      {bill && (
        <>
          <hr />
          <strong>Total: ₹{bill.total}</strong>
        </>
      )}
    </div>
  );
}