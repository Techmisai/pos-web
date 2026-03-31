import React, { useEffect } from "react";
import { useKitchenStore } from "@/store/kitchen.store";

export default function KitchenPage() {
  const {
    tickets,
    startPolling,
    updateItemStatus,
    completeTicket,
    completeAllTickets,
    cancelTicket
  } = useKitchenStore();

  useEffect(() => {
    const stop = startPolling();
    return stop;
  }, [startPolling]);

  return (
    <div className="menu-container">
      <div className="menu-header">
        <h2 className="menu-title">Kitchen Management</h2>
        <span className="menu-count">
          {tickets.length} orders
        </span>
          {tickets.length > 0 && (
            <button
              onClick={() => {
                if (
                  confirm(
                    "Mark ALL kitchen tickets as completed?"
                  )
                ) {
                  completeAllTickets();
                }
              }}
              style={{
                background: "var(--accent-success)",
                color: "#fff",
                padding: "6px 10px",
                borderRadius: 6,
                border: "none",
                cursor: "pointer",
                fontWeight: 600,
                transition: "opacity 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.opacity = "0.9";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.opacity = "1";
              }}
            >
              Complete All
            </button>
          )}
      </div>

      {/* ✅ EMPTY STATE */}
      {tickets.length === 0 ? (
        <div
          style={{
            padding: 40,
            textAlign: "center",
            opacity: 0.6,
            fontSize: 16,
            color: "var(--text-secondary)",
          }}
        >
          🍳 No orders in kitchen  
          <div style={{ fontSize: 13, marginTop: 6 }}>
            Waiting for new orders…
          </div>
        </div>
      ) : (
        <div className="menu-grid pos-scroll">
          {tickets.map((t) => {
            const isClosed = t.status === "COMPLETED" || t.status === "CANCELLED";

            return (
              <div
                key={t.id}
                className="menu-card enabled"
              >
                {/* HEADER */}
                <div>
                  <div className="menu-name" style={{ color: "var(--text-primary)" }}>
                    Order {t.orderId?.slice?.(0,6) ?? "-"}
                  </div>
                    <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                      {t.order?.orderType === "DINE_IN"
                        ? `Table: ${t.order?.tableNo ?? "-"}`
                        : `QO: ${t.order?.qoType ?? "-"}`}
                    </div>
                </div>

                {/* ITEMS */}
                <div style={{ marginTop: 8 }}>
                  {t.items.map((i) => (
                    <div
                      key={i.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 6,
                        opacity:
                          i.status === "DONE" ||
                          i.status === "CANCELLED"
                            ? 0.5
                            : 1,
                      }}
                    >
                      {i.orderItem?.isParcelOrigin && (
                        <span style={{ marginRight: 0 }}>
                          📦
                        </span>
                      )}
                      <span
                        style={{
                          fontSize: "12px",
                          fontWeight: 600,
                          color: "var(--text-primary)",
                        }}
                      >
                        {i.orderItem?.menuItem?.name ?? "Item"} × {i.qty}
                      </span>
                      <div style={{ display: "flex", gap: 4 }}>
                        {i.status === "PENDING" && (
                          <button
                            disabled={isClosed}
                            onClick={() => updateItemStatus(i.id, "PREPARING")}
                            style={{
                              marginLeft: "6px",
                              padding: "4px 10px",
                              fontSize: "12px",
                              fontWeight: 600,
                              borderRadius: "6px",
                              border: "none",
                              backgroundColor: "var(--accent-warning)",
                              color: "#fff",
                              cursor: "pointer",
                              transition: "opacity 0.2s ease",
                            }}
                            onMouseEnter={(e) => {
                              if (!isClosed) e.currentTarget.style.opacity = "0.9";
                            }}
                            onMouseLeave={(e) => {
                              if (!isClosed) e.currentTarget.style.opacity = "1";
                            }}
                          >
                            Prep
                          </button>
                        )}
                        {i.status === "PREPARING" && (
                          <button
                            onClick={() => updateItemStatus(i.id, "DONE")}
                            style={{
                              marginLeft: "6px",
                              padding: "3px 8px",
                              fontSize: "11px",
                              fontWeight: 500,
                              borderRadius: "999px",
                              border: "1px solid var(--accent-success)",
                              backgroundColor: "var(--accent-success)",
                              color: "#fff",
                              cursor: "pointer",
                              transition: "opacity 0.2s ease",
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.opacity = "0.9";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.opacity = "1";
                            }}
                          >
                            Done
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: 6,
                    marginTop: 10,
                  }}
                >
                  {/* COMPLETE */}
                  <button
                    onClick={() => completeTicket(t.id)}
                    style={{
                      flex: 1.7,
                      padding: "10px 12px",
                      fontSize: "11px",
                      fontWeight: 700,
                      borderRadius: "8px",
                      border: "none",
                      backgroundColor: "var(--accent-primary)",
                      color: "#fff",
                      cursor: "pointer",
                      transition: "opacity 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = "0.9";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = "1";
                    }}
                  >
                    Complete
                  </button>

                  {/* CANCEL */}
                  <button
                    onClick={() => {
                      const reason = prompt("Cancel kitchen ticket reason?");
                      if (!reason) return;
                      cancelTicket(t.id, reason);
                    }}
                    style={{
                      flex: 1,
                      padding: "10px 12px",
                      fontSize: "11px",
                      fontWeight: 700,
                      borderRadius: "8px",
                      border: "none",
                      backgroundColor: "var(--accent-danger)",
                      color: "#fff",
                      cursor: "pointer",
                      transition: "opacity 0.2s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.opacity = "0.9";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.opacity = "1";
                    }}
                  >
                    Cancel
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}