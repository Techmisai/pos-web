import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useOrderStore } from "@/store/order.store";
import { getMenuNameById } from "@/helper/menuLookup";

export function DeliveryOrderPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();

  const {
    order,
    items,
    sentToKitchen,
    sendToKitchen,
    cancelOrder,
    reset,
    updateStatus,
  } = useOrderStore();

  /* ───────── GUARDS ───────── */
  useEffect(() => {
    if (!order) return;
    if (order.orderType !== "DELIVERY") {
      reset();
      navigate("/orders", { replace: true });
    }
  }, [order, navigate, reset]);

  useEffect(() => {
    if (!orderId) return;
    reset();
    useOrderStore.getState().loadOrderWithBill(orderId);
  }, [orderId, reset]);

  useEffect(() => {
    if (order?.status === "COMPLETED") {
      reset();
      navigate("/orders", {
        replace: true,
        state: { orderMode: "DELIVERY" },
      });
    }
  }, [order?.status, navigate, reset]);

  if (!order) {
    return (
      <div className="order-container empty">
        <p className="muted">No delivery order selected</p>
        <button
          className="secondary-btn"
          onClick={() => {
            reset();
            navigate("/orders", {
              replace: true,
              state: { orderMode: "DELIVERY" },
            });
          }}
        >
          ← Back to Delivery Orders
        </button>
      </div>
    );
  }

  return (
    <div className="order-container">
      {/* ───────── HEADER ───────── */}
      <div className="order-header">
        <div>
          <h3 className="order-title">
            Delivery – #{order.sequence}
          </h3>

          <div className="order-sub-row">
            {order.source && (
              <span className={`source-badge ${order.source.toLowerCase()}`}>
                {order.source}
              </span>
            )}

            {order.externalOrderId && (
              <span className="external-id">
                {order.externalOrderId}
              </span>
            )}

            <span className="order-time">
              {new Date(order.createdAt).toLocaleTimeString()}
            </span>
          </div>
        </div>

        <button
          className="secondary-btn"
          onClick={() => {
            reset();
            navigate("/orders", {
              replace: true,
              state: { orderMode: "DELIVERY" },
            });
          }}
        >
          ← Back
        </button>
      </div>

      {/* ───────── ITEMS ───────── */}
      <div className="order-scroll">
        {items.length === 0 && (
          <p className="muted">No items in this order</p>
        )}

        {items.map((i) => (
          <div key={i.id} className="order-item">
            <div className="item-left">
              <div className="order-item-name">
                {i.menuItem?.name ?? getMenuNameById(i.menuItemId)}
              </div>

              {/* {i.menuItem?.session && (
                <div className="item-session">
                  {i.menuItem.session}
                </div>
              )} */}
            </div>

            <div className="order-item-meta">
              <span className="qty">
                {i.qty} × ₹{i.price}
              </span>
              <span className="amount">
                ₹{i.qty * i.price}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* ───────── ACTIONS ───────── */}
      <div className="order-actions-fixed">

        <button
          className={`billing-confirm-btn ${
            sentToKitchen ? "disabled" : "active"
          }`}
          disabled={
            sentToKitchen ||
            items.length === 0 ||
            order.status === "COMPLETED"
          }
          onClick={sendToKitchen}
        >
          {sentToKitchen
            ? "Sent to Kitchen"
            : "Send to Kitchen"}
        </button>

        <button
          className="billing-confirm-btn active"
          disabled={order.status === "COMPLETED"}
          onClick={() => updateStatus("COMPLETED")}
        >
          {order.status === "COMPLETED"
            ? "Delivery Completed"
            : "Mark Delivery Completed"}
        </button>

        <button
          className="billing-cancel-btn"
          disabled={order.status === "COMPLETED"}
          onClick={async () => {
            const confirmed = window.confirm(
              "Are you sure you want to cancel this delivery order?"
            );

            if (!confirmed) return;

            try {
              await cancelOrder("Cancelled by staff");

              reset();
              navigate("/orders", {
                replace: true,
                state: { orderMode: "DELIVERY" },
              });
            } catch (err) {
              console.error("Cancel order failed", err);
              alert("Failed to cancel order. Please try again.");
            }
          }}
        >
          Cancel Order
        </button>

      </div>
    </div>
  );
}