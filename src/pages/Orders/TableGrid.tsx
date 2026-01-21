import React, { useEffect, useState } from "react";
import { useTableStore } from "@/store/table.store";
import { useOrderStore } from "@/store";
import { getOrderByTable } from "@/api/orders.api";
import { getBillByOrder } from "@/api/billing.api";
import { useBillingStore } from "@/store/billing.store";

const TABLE_COLORS: Record<string, string> = {
  FREE: "#2e7d32",
  OCCUPIED: "#c62828",
  BILLING: "#f9a825",
  MAINTENANCE: "#424242",
};

const ORDER_COLORS: Record<string, string> = {
  CREATED: "#546e7a",
  BILLING: "#f9a825",
  COMPLETED: "#2e7d32",
  CANCELLED: "#424242",
};

const TABLES_PER_PAGE = 12;
const RECENT_PER_PAGE = 4;

export function TableGrid() {
  const { tables, loadTables, selectTable, reset: resetTable } =
    useTableStore();

  const {
    createNewOrder,
    loadOrder,
    activeOrders,
    loadActiveOrders,
  } = useOrderStore();

  const { loadBill } = useBillingStore();

  const [page, setPage] = useState(0);
  const [recentPage, setRecentPage] = useState(0);

  useEffect(() => {
    loadTables();
    loadActiveOrders();
  }, []);

  useEffect(() => {
    setPage(0);
  }, [tables.length]);

  useEffect(() => {
    setRecentPage(0);
  }, [activeOrders.length]);

  const totalPages = Math.ceil(
    tables.length / TABLES_PER_PAGE
  );

  const pagedTables = tables.slice(
    page * TABLES_PER_PAGE,
    page * TABLES_PER_PAGE + TABLES_PER_PAGE
  );

  const todayTableOrders = activeOrders.filter(
    (o) =>
      o.orderType === "DINE_IN" &&
      o.tableNo &&
      ["COMPLETED", "CANCELLED"].includes(o.status)
  );

  const recentTotalPages = Math.ceil(
    todayTableOrders.length / RECENT_PER_PAGE
  );

  const pagedRecentOrders = todayTableOrders.slice(
    recentPage * RECENT_PER_PAGE,
    recentPage * RECENT_PER_PAGE + RECENT_PER_PAGE
  );

  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const onSelectTable = async (table: any) => {
    selectTable(table);

    const res = await getOrderByTable(table.name);

    if (
      res.data &&
      res.data.id &&
      !["COMPLETED", "CANCELLED"].includes(res.data.status)
    ) {
      loadOrder(res.data, res.data.items ?? []);
      const billRes = await getBillByOrder(res.data.id);
      loadBill(billRes.data ?? null);
      return;
    }

    await createNewOrder("DINE_IN", table.name);
  };

  const onSelectTodayOrder = async (order: any) => {
    resetTable();
    loadOrder(order, order.items ?? []);
    const billRes = await getBillByOrder(order.id);
    loadBill(billRes.data ?? null);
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
          Table Orders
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
        {/* ───── LEFT: TABLE GRID ───── */}
        <div style={{ flex: 0.5, paddingTop: 4 }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, 100px)",
              gridTemplateRows: "repeat(2, 75px)",
              gap: 12,
            }}
          >
            {pagedTables.map((t) => (
              <button
                key={t.id}
                onClick={() => onSelectTable(t)}
                disabled={t.status === "MAINTENANCE"}
                style={{
                  width: 100,
                  height: 75,
                  padding: 12,
                  border: "1px solid #666",
                  background: TABLE_COLORS[t.status],
                  color: "#fff",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor:
                    t.status === "MAINTENANCE"
                      ? "not-allowed"
                      : "pointer",
                  opacity:
                    t.status === "MAINTENANCE" ? 0.6 : 1,
                }}
              >
                <div style={{ fontSize: 14, fontWeight: 600 }}>
                  {t.name}
                </div>
                <small>{t.status}</small>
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
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {pagedRecentOrders.length === 0 && (
              <p style={{ opacity: 0.6 }}>
                No completed / cancelled orders
              </p>
            )}

            {pagedRecentOrders.map((o) => (
              <button
                key={o.id}
                onClick={() => onSelectTodayOrder(o)}
                style={{
                  textAlign: "left",
                  padding: 10,
                  border: "1px solid #444",
                  background: "#1e1e1e",
                  color: "#fff",
                  cursor: "pointer",
                }}
              >
                <strong>
                  Table {o.tableNo} – {o.sequence}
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
                Page {recentPage + 1} / {recentTotalPages}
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