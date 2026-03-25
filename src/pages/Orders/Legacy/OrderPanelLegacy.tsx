import React from "react";
import { useOrderStore } from "@/store";
import { useBillingStore } from "@/store/billing.store";

export default function OrderPanelLegacy() {
  const {
    items,
    updateItemQty,
    removeItem,
    clearOrderItems,
    order,
    sentToKitchen,
  } = useOrderStore();

  const sendToKitchen = useOrderStore((s) => s.sendToKitchen);

  const createBill = useBillingStore((s) => s.createBill);
  const bill = useBillingStore((s) => s.bill);

  const getPrice = (item: any) => {
    return item.price ?? 0;
  };

  const total = items.reduce(
    (sum, i) => sum + i.qty * getPrice(i),
    0
  );

  const isLocked = sentToKitchen || !!bill;

  const handleSend = async () => {
    if (!order || items.length === 0) return;

    await sendToKitchen();
    await useOrderStore.getState().loadOrderWithBill(order.id);
    await useOrderStore.getState().loadActiveOrders();
  };

  const handleBill = async () => {
    if (!order || !sentToKitchen) return;

    await createBill(order.id);
    await useOrderStore.getState().loadOrderWithBill(order.id);
    await useOrderStore.getState().loadActiveOrders();
  };

  return (
    <div className="order-panel-root">
      <div className="order-panel-title">
        Current Order
      </div>

      <div className="order-panel-list">
        {items.length === 0 && (
          <div className="order-empty">
            No items
          </div>
        )}

        {items.map((item) => (
          <div
            key={item.id}
            className={`order-card ${isLocked ? "locked" : ""}`}
          >
            <div className="order-card-info">
              <div className="order-name">
                {item.menuItem?.name || "Item"}
              </div>

              <div className="order-price">
                ₹{getPrice(item)}
              </div>
            </div>

            <div className="order-actions">
              <button
                disabled={isLocked}
                onClick={() => updateItemQty(item.id, -1)}
                className="qty-btn"
              >
                -
              </button>

              <div className="qty-value">
                {item.qty}
              </div>

              <button
                disabled={isLocked}
                onClick={() => updateItemQty(item.id, 1)}
                className="qty-btn"
              >
                +
              </button>

              <button
                disabled={isLocked}
                onClick={() => removeItem(item.id)}
                className="remove-btn"
              >
                ✕
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="order-total">
        ₹{total}
      </div>

      <div className="order-panel-actions">
        <button
          disabled={items.length === 0 || sentToKitchen}
          onClick={handleSend}
          className="action-btn success"
        >
          Send
        </button>

        {!bill && (
          <button
            disabled={!sentToKitchen}
            onClick={handleBill}
            className="action-btn primary"
          >
            Bill
          </button>
        )}

        <button
          disabled={isLocked}
          onClick={clearOrderItems}
          className="action-btn warning"
        >
          Clear
        </button>
      </div>
    </div>
  );
}