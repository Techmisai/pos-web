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

  const getOrderCategory = (o: MergeOrder) => {
    if (o.orderType === "DINE_IN") return "TABLE";
    if (o.orderType === "QO" && o.qoType === "PARCEL") return "PARCEL";
    if (o.orderType === "QO" && o.qoType === "REGULAR") return "REGULAR";
    return "OTHER";
  };

  const currentCategory = useMemo(() => {
    if (currentOrderType === "DINE_IN") return "TABLE";

    const currentOrder = orders.find(o => o.id === currentOrderId);

    if (currentOrder?.qoType === "REGULAR") return "REGULAR";
    if (currentOrder?.qoType === "PARCEL") return "PARCEL";

    return "OTHER";
  }, [currentOrderType, currentOrderId, orders]);

  const candidates = useMemo(() => {
    return orders.filter((o) => {
      if (o.id === currentOrderId) return false;
      if (["COMPLETED", "CANCELLED", "MERGED"].includes(o.status)) return false;
      
      const category = getOrderCategory(o);

      const searchMatch =
        o.id.toLowerCase().includes(search.toLowerCase()) ||
        (o.tableNo ?? "").toLowerCase().includes(search.toLowerCase());

      if (!searchMatch) return false;

      if (currentCategory === "TABLE") {
        return category === "TABLE" || category === "PARCEL" || category === "REGULAR";
      }
      if (currentCategory === "PARCEL") {
        return category === "TABLE" || category === "REGULAR";
      }
      return false;
    });
  }, [orders, currentOrderId, currentCategory, search]);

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
          background: "var(--bg-card)",
          borderRadius: 16,
          border: "1px solid var(--border-dark)",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxShadow: "var(--shadow-lg)",
        }}
      >
        <div
          style={{
            padding: "16px 20px",
            borderBottom: "1px solid var(--border-dark)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ color: "var(--text-primary)", fontWeight: 600, fontSize: 16 }}>
              Merge Order
            </div>
            <div style={{ color: "var(--text-secondary)", fontSize: 12 }}>
              Select order to merge into current order
            </div>
          </div>

          <button
            onClick={onClose}
            style={{
              background: "transparent",
              border: "none",
              color: "var(--text-secondary)",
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
            borderBottom: "1px solid var(--border-dark)",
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
              border: "1px solid var(--border-dark)",
              background: "var(--bg-secondary)",
              color: "var(--text-primary)",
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
            <div style={{ color: "var(--text-secondary)", textAlign: "center" }}>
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
                onClick={() => {
                  const category = getOrderCategory(o);
                  let sourceId: string;
                  let targetId: string;
                  if (currentCategory === "TABLE") {
                    sourceId = o.id;
                    targetId = currentOrderId;
                  }
                  else {
                    sourceId = currentOrderId;
                    targetId = o.id;
                  }
                  onMerge(sourceId, targetId);
                }}
                style={{
                  width: "100%",
                  padding: "12px 16px",
                  borderRadius: 12,
                  border: "1px solid var(--border-dark)",
                  background: "var(--bg-secondary)",
                  color: "var(--text-primary)",
                  marginBottom: 10,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  cursor: "pointer",
                  transition: "background 0.2s ease",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "var(--bg-hover)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "var(--bg-secondary)";
                }}
              >
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                    {label}
                  </div>
                  <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                    #{o.id.slice(0, 6)}
                  </div>
                </div>

                <div style={{ color: "var(--accent-success)", fontWeight: 500 }}>
                  Merge →
                </div>
              </button>
            );
          })}
        </div>

        <div
          style={{
            padding: 16,
            borderTop: "1px solid var(--border-dark)",
          }}
        >
          <button
            onClick={onClose}
            style={{
              width: "100%",
              padding: "10px",
              borderRadius: 10,
              background: "var(--bg-secondary)",
              border: "1px solid var(--border-dark)",
              color: "var(--text-primary)",
              cursor: "pointer",
              transition: "background 0.2s ease",
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = "var(--bg-hover)";
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = "var(--bg-secondary)";
            }}
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}