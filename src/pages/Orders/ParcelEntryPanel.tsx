import React, { useEffect } from "react";
import { useOrderStore } from "@/store";

const ORDER_COLORS: Record<string, string> = {
  CREATED: "#2e7d32",
  PREPARING: "#f9a825",
  READY: "#1565c0",
  CANCELLED: "#424242",
};

export function ParcelEntryPanel({
  mode,
}: {
  mode: "PARCEL" | "DELIVERY";
}) {
  const {
    createNewOrder,
    activeOrders,
    loadActiveOrders,
    loadOrder,
  } = useOrderStore();

  useEffect(() => {
    loadActiveOrders();
  }, []);

  const onCreate = async () => {
    const order = await createNewOrder(mode);
    loadOrder(order, []);
  };

  const orders = activeOrders.filter(
    (o) => o.orderType === mode
  );

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });

  return (
    <div style={{ flex: 2, padding: 16 }}>
      <h3>
        {mode === "PARCEL" ? "Parcel Orders" : "Delivery Orders"}
      </h3>

      <button onClick={onCreate} style={{ marginBottom: 12 }}>
        Create {mode} Order
      </button>

      {orders.length === 0 && (
        <p>No {mode.toLowerCase()} orders today</p>
      )}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 1fr)",
          gap: 12,
        }}
      >
        {orders.map((o) => (
          <button
            key={o.id}
            onClick={() => loadOrder(o, o.items ?? [])}
            style={{
              padding: 16,
              textAlign: "left",
              background: ORDER_COLORS[o.status] ?? "#333",
              color: "#fff",
              border: "1px solid #444",
              cursor: "pointer",
            }}
          >
            <strong>{mode}</strong>
            <br />
            <small>
              {formatTime(o.createdAt)} · {o.status}
            </small>
          </button>
        ))}
      </div>
    </div>
  );
}