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
                background: "#05b10d",
                color: "white",
                padding: "6px 10px",
                borderRadius: 6,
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
            // const canComplete = t.items.every(
            //   (i) =>
            //     i.status === "DONE" ||
            //     i.status === "CANCELLED"
            // );

            return (
              <div
                key={t.id}
                className="menu-card enabled"
              >
                {/* HEADER */}
                <div>
                  <div className="menu-name">
                    Order {t.orderId?.slice?.(0,6) ?? "-"}
                  </div>
                    <div style={{ fontSize: 12 }}>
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
                        }}
                      >
                        {i.orderItem?.menuItem?.name ?? "Item"} × {i.qty}
                      </span>
                      <div style={{ display: "flex", gap: 4 }}>
                        {i.status === "PENDING" && (
                          <button
                            // disabled={isClosed || !canComplete}
                            disabled={isClosed}
                            onClick={() => updateItemStatus(i.id, "PREPARING")}
                            style={{
                              marginLeft: "6px",
                              padding: "4px 10px",
                              fontSize: "12px",
                              fontWeight: 600,
                              borderRadius: "6px",
                              border: "none",
                              backgroundColor: "#f59e0b",
                              color: "#111827",
                              cursor: "pointer",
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
                              border: "1px solid #16a34a",
                              backgroundColor: "#16a34a",
                              color: "#ffffff",
                              cursor: "pointer",
                            }}
                          >
                            Done
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* <button
                  onClick={() => completeTicket(t.id)}
                  style={{
                    marginTop: 10,
                    width: "100%",
                    padding: "10px 12px",
                    fontSize: "14px",
                    fontWeight: 700,
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: "#2563eb", // blue
                    color: "#fff",
                    cursor: "pointer",
                  }}
                >
                  Complete
                </button> */}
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
                    // disabled={!canComplete}
                    style={{
                      flex: 1,
                      padding: "10px 12px",
                      fontSize: "14px",
                      fontWeight: 700,
                      borderRadius: "8px",
                      border: "none",
                      // backgroundColor: canComplete ? "#2563eb" : "#94a3b8",
                      backgroundColor: "#2563eb",
                      color: "#fff",
                      // cursor: canComplete ? "pointer" : "not-allowed",
                      cursor: "pointer",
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
                      padding: "10px 12px",
                      fontSize: "14px",
                      fontWeight: 700,
                      borderRadius: "8px",
                      border: "none",
                      backgroundColor: "#dc2626", // red
                      color: "#fff",
                      cursor: "pointer",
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