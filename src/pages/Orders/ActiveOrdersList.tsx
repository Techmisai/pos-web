import React, { useState, useMemo } from "react";

type MergeOrder = {
  id: string;
  orderType: string;
  qoType?: string | null;
  tableNo?: string | null;
  status: string;
};

type Props = {
  open: boolean;
  currentOrderId: string;
  currentOrderType: string;
  orders: MergeOrder[];
  onClose: () => void;
  onMerge: (sourceId: string, targetId: string) => Promise<void>;
};

export default function MergeOrderDialog({
  open,
  currentOrderId,
  currentOrderType,
  orders,
  onClose,
  onMerge,
}: Props) {
  const [search, setSearch] = useState("");

  const candidates = useMemo(() => {
    return orders.filter(
      (o) =>
        o.id !== currentOrderId &&
        currentOrderType === "DINE_IN" &&
        o.orderType !== "DELIVERY" &&
        !["COMPLETED", "CANCELLED", "MERGED"].includes(o.status) &&
        (
          o.id.toLowerCase().includes(search.toLowerCase()) ||
          (o.tableNo ?? "").toLowerCase().includes(search.toLowerCase())
        )
    );
  }, [orders, currentOrderId, currentOrderType, search]);

  if (!open) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "rgba(0,0,0,0.65)",
        backdropFilter: "blur(4px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div
        style={{
          width: 460,
          maxHeight: "75vh",
          background: "#111827",
          borderRadius: 16,
          border: "1px solid #374151",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
        }}
      >
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid #374151",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ color: "#fff", fontWeight: 600, fontSize: 16 }}>
              Merge Order
            </div>
            <div style={{ color: "#9ca3af", fontSize: 12 }}>
              Select order to merge into current order
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              color: "#9ca3af",
              fontSize: 20,
              cursor: "pointer",
            }}
          >
            ×
          </button>
        </div>

        <div
          style={{
            padding: 16,
            borderBottom: "1px solid #374151",
          }}
        >
          <input
            placeholder="Search order id or table..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              width: "100%",
              padding: "8px 12px",
              borderRadius: 8,
              border: "1px solid #374151",
              background: "#1f2937",
              color: "#fff",
              outline: "none",
            }}
          />
        </div>

        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: 16,
          }}
        >
          {candidates.length === 0 && (
            <div style={{ color: "#9ca3af", textAlign: "center" }}>
              No available orders
            </div>
          )}

          {candidates.map((o) => {
            const label =
              o.orderType === "DINE_IN"
                ? `Table ${o.tableNo ?? "?"}`
                : o.qoType || o.orderType;

            return (
              <button
                key={o.id}
                onClick={() => onMerge(o.id, currentOrderId)}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: 12,
                  border: "1px solid #374151",
                  background: "#1f2937",
                  color: "#fff",
                  marginBottom: 10,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  cursor: "pointer",
                }}
              >
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontWeight: 600 }}>
                    {label}
                  </div>
                  <div style={{ fontSize: 12, color: "#9ca3af" }}>
                    #{o.id.slice(0, 6)}
                  </div>
                </div>

                <div style={{ color: "#22c55e", fontWeight: 500 }}>
                  Merge →
                </div>
              </button>
            );
          })}
        </div>

        <div
          style={{
            padding: 16,
            borderTop: "1px solid #374151",
          }}
        >
          <button
            onClick={onClose}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: 10,
              background: "#1f2937",
              border: "1px solid #374151",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}