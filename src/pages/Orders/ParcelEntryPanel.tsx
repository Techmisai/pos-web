import React, { useEffect, useState } from "react";
import { useOrderStore } from "@/store";
import { getBillByOrder } from "@/api/billing.api";
import { useBillingStore } from "@/store/billing.store";

const ORDER_COLORS: Record<string, string> = {
  CREATED: "#546e7a",
  BILLING: "#f9a825",
  COMPLETED: "#2e7d32",
  CANCELLED: "#424242",
};

const ORDERS_PER_PAGE = 8;
const RECENT_PER_PAGE = 5;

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

  const { loadBill } = useBillingStore();

  const [page, setPage] = useState(0);
  const [recentPage, setRecentPage] = useState(0);

  useEffect(() => {
    loadActiveOrders();
  }, []);

  useEffect(() => {
    setPage(0);
    setRecentPage(0);
  }, [activeOrders.length]);

  const orders = activeOrders.filter(
    (o) => o.orderType === mode
  );

  const active = orders.filter(
    (o) => !["COMPLETED", "CANCELLED"].includes(o.status)
  );

  const history = orders.filter(
    (o) => ["COMPLETED", "CANCELLED"].includes(o.status)
  );

  /* ───── LEFT PAGINATION ───── */
  const totalPages = Math.ceil(
    active.length / ORDERS_PER_PAGE
  );

  const pagedOrders = active.slice(
    page * ORDERS_PER_PAGE,
    page * ORDERS_PER_PAGE + ORDERS_PER_PAGE
  );

  /* ───── RIGHT PAGINATION ───── */
  const recentTotalPages = Math.ceil(
    history.length / RECENT_PER_PAGE
  );

  const pagedRecentOrders = history.slice(
    recentPage * RECENT_PER_PAGE,
    recentPage * RECENT_PER_PAGE + RECENT_PER_PAGE
  );

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const onCreate = async () => {
    const order = await createNewOrder(mode);
    loadOrder(order, []);
  };

  const onSelectOrder = async (o: any) => {
    loadOrder(o, o.items ?? []);
    const billRes = await getBillByOrder(o.id);
    loadBill(billRes.data ?? null);

    const index = active.findIndex(
      (x) => x.id === o.id
    );
    if (index !== -1) {
      setPage(
        Math.floor(index / ORDERS_PER_PAGE)
      );
    }
  };

  return (
    <div style={{ flex: 1, padding: 16, width: "100%" }}>
      {/* ───────── HEADERS ROW ───────── */}
      <div
        style={{
          display: "flex",
          gap: 16,
          alignItems: "flex-start",
          marginBottom: 12,
        }}
      >
        <h3 style={{ margin: 0, flex: 0.5 }}>
          {mode === "PARCEL"
            ? "Parcel Orders"
            : "Delivery Orders"}
        </h3>

        <h3 style={{ margin: 0, flex: 0.3, paddingBottom: 10 }}>
          Recent orders
        </h3>
      </div>

      {/* ───────── MAIN CONTENT ROW ───────── */}
      <div
        style={{
          display: "flex",
          gap: 16,
          alignItems: "stretch", // ✅ FIX
        }}
      >
        {/* ───── LEFT: ACTIVE GRID ───── */}
        <div style={{ flex: 0.5, paddingTop: 4 }}>
          {active.length === 0 && (
            <p style={{ opacity: 0.6 }}>
              No active {mode.toLowerCase()} orders
            </p>
          )}

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              gridTemplateRows: "repeat(2, 1fr)",
              gap: 12,
            }}
          >
            {/* CREATE CARD */}
            <button
              onClick={onCreate}
              style={{
                width: 150,
                minHeight: 85,
                padding: 12,
                border: "2px dashed #555",
                background: "#2a2a2a",
                color: "#bbb",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                opacity: 0.85,
              }}
            >
              <div style={{ fontSize: 28 }}>+</div>
              <div style={{ fontSize: 13 }}>
                Create Order
              </div>
            </button>

            {pagedOrders.map((o) => (
              <button
                key={o.id}
                onClick={() => onSelectOrder(o)}
                style={{
                  width: 150,
                  minHeight: 85,
                  padding: 12,
                  textAlign: "left",
                  background: ORDER_COLORS[o.status],
                  color: "#fff",
                  border: "1px solid #444",
                }}
              >
                <strong>
                  {mode} - {o.sequence}
                </strong>

                <div
                  style={{
                    display: "flex",
                    gap: 6,
                    marginTop: 6,
                    fontSize: 12,
                  }}
                >
                  <span>{formatTime(o.createdAt)}</span>
                  <span>·</span>
                  <span>{o.status}</span>
                </div>
              </button>
            ))}
          </div>

          {totalPages > 1 && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 12,
              }}
            >
              <button
                disabled={page === 0}
                onClick={() =>
                  setPage((p) => Math.max(0, p - 1))
                }
              >
                ⬅ Prev
              </button>

              <span style={{ fontSize: 12, opacity: 0.7 }}>
                Page {page + 1} / {totalPages}
              </span>

              <button
                disabled={page >= totalPages - 1}
                onClick={() =>
                  setPage((p) =>
                    Math.min(totalPages - 1, p + 1))
                }
              >
                Next ➡
              </button>
            </div>
          )}
        </div>

        {/* ───── RIGHT: RECENT ORDERS ───── */}
        <div style={{ paddingTop: 4, flex: 0.3 }}>
          {pagedRecentOrders.length === 0 && (
            <p style={{ opacity: 0.6 }}>
              No completed / cancelled orders
            </p>
          )}

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {pagedRecentOrders.map((o) => (
              <button
                key={o.id}
                onClick={() => onSelectOrder(o)}
                style={{
                  textAlign: "left",
                  padding: 10,
                  border: "1px solid #444",
                  background: "#1e1e1e",
                  color: "#fff",
                }}
              >
                <strong>
                  {mode} – {o.sequence}
                </strong>

                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    marginTop: 4,
                    fontSize: 12,
                  }}
                >
                  <span>{formatTime(o.createdAt)}</span>
                  <span>·</span>
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      backgroundColor:
                        ORDER_COLORS[o.status] ?? "#999",
                      display: "inline-block",
                      borderRadius: 2,
                    }}
                  />
                  <span>{o.status}</span>
                </div>
              </button>
            ))}
          </div>

          {recentTotalPages > 1 && (
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                marginTop: 10,
              }}
            >
              <button
                disabled={recentPage === 0}
                onClick={() =>
                  setRecentPage((p) => Math.max(0, p - 1))
                }
              >
                ⬅ Prev
              </button>

              <span style={{ fontSize: 12, opacity: 0.7 }}>
                Page {recentPage + 1} /{" "}
                {recentTotalPages}
              </span>

              <button
                disabled={
                  recentPage >= recentTotalPages - 1
                }
                onClick={() =>
                  setRecentPage((p) =>
                    Math.min(
                      recentTotalPages - 1,
                      p + 1
                    )
                  )
                }
              >
                Next ➡
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}