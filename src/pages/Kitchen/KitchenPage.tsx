import React, { useEffect } from "react";
import { useKitchenStore } from "@/store/kitchen.store";

export default function KitchenPage() {
  const {
    tickets,
    startPolling,
    updateItemStatus,
    completeTicket,
    completeAllTickets,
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
            const canComplete = t.items.every(
              (i) =>
                i.status === "DONE" ||
                i.status === "CANCELLED"
            );

            return (
              <div
                key={t.id}
                className="menu-card enabled"
              >
                {/* HEADER */}
                <div>
                  <div className="menu-name">
                    Order #{t.orderId.slice(-4)}
                  </div>
                  <div style={{ fontSize: 12 }}>
                    Table: {t.order.tableNo ?? "-"}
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
                      <span>
                        {i.orderItem.menuItem.name} × {i.qty}
                      </span>

                      <div style={{ display: "flex", gap: 4 }}>
                        {i.status === "PENDING" && (
                          <button
                            onClick={() =>
                              updateItemStatus(
                                i.id,
                                "PREPARING"
                              )
                            }
                          >
                            Prep
                          </button>
                        )}

                        {i.status === "PREPARING" && (
                          <button
                            onClick={() =>
                              updateItemStatus(
                                i.id,
                                "DONE"
                              )
                            }
                          >
                            Done
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* COMPLETE */}
                <button
                  disabled={!canComplete}
                  onClick={() =>
                    completeTicket(t.id)
                  }
                  style={{ marginTop: 10 }}
                >
                  Complete
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}