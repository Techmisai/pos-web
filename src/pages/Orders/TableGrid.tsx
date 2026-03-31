import React, { useEffect, useState } from "react";
import { useTableStore } from "@/store/table.store";
import { useKitchenStore, useOrderStore } from "@/store";
import { getOrderByTable } from "@/api/orders.api";
import { getBillByOrder } from "@/api/billing.api";
import { useBillingStore } from "@/store/billing.store";
import { CookingPot } from "lucide-react";
import { notifyCaptainApi } from "@/api/kitchen.api";

const TABLE_COLORS: Record<string, string> = {
  FREE: "var(--accent-success)",
  OCCUPIED: "var(--accent-danger)",
  BILLING: "var(--accent-warning)",
  MAINTENANCE: "var(--text-tertiary)",
};

const ORDER_COLORS: Record<string, string> = {
  CREATED: "#546e7a",
  BILLING: "var(--accent-warning)",
  READY: "var(--accent-primary)",
  COMPLETED: "var(--accent-success)",
  CANCELLED: "var(--text-tertiary)",
  MERGED: "#f4f800",
};

const TABLES_PER_PAGE = 12;
const RECENT_PER_PAGE = 5;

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
  const { summaries, loadSummariesForOrders } = useKitchenStore();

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

  useEffect(() => {
    const dineInOrderIds = activeOrders
      .filter(o => o.orderType === "DINE_IN")
      .map(o => o.id);

    if (dineInOrderIds.length > 0) {
      loadSummariesForOrders(dineInOrderIds, true);
    }
  }, [activeOrders]);

  const totalPages = Math.ceil(
    tables.length / TABLES_PER_PAGE
  );

  const pagedTables = tables.slice(
    page * TABLES_PER_PAGE,
    page * TABLES_PER_PAGE + TABLES_PER_PAGE
  );

  const todayTableOrders = activeOrders
    .filter(
      o =>
        o.orderType === "DINE_IN" &&
        o.tableNo &&
        ["COMPLETED", "CANCELLED", "MERGED"].includes(o.status)
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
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
      !["COMPLETED", "CANCELLED", "MERGED"].includes(res.data.status)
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

  const getActiveOrderForTable = (tableName: string) =>
    activeOrders.find(
      o =>
        o.orderType === "DINE_IN" &&
        o.tableNo === tableName &&
        !["COMPLETED", "CANCELLED", "MERGED"].includes(o.status)
    );

  useEffect(() => {
    const poll = async () => {
      await Promise.all([
        loadTables(),
        loadActiveOrders(),
      ]);

      const dineInOrderIds = useOrderStore
        .getState()
        .activeOrders
        .filter(o => o.orderType === "DINE_IN")
        .map(o => o.id);

      if (dineInOrderIds.length > 0) {
        await loadSummariesForOrders(dineInOrderIds, true);
      }
    };

    poll();

    const interval = setInterval(poll, 5000);
    return () => clearInterval(interval);
  }, []);

  const groupedTables = tables.reduce<Record<string, typeof tables>>(
    (acc, table) => {
      const categoryName =
        table.category?.name ?? "Uncategorized";

      if (!acc[categoryName]) {
        acc[categoryName] = [];
      }

      acc[categoryName].push(table);
      return acc;
    },
    {}
  );

  return (
    <div style={{ flex: 1, padding: 16, width: "100%" }}>
      <div
        style={{
          display: "flex",
          gap: 16,
          marginBottom: 12,
        }}
      >
        <div style={{ flex: 1 }}>
          <h3 style={{ margin: 0, color: "var(--text-primary)" }}>Table Orders</h3>
        </div>

        <div style={{ flex: 0.6 }}>
          <h3 style={{ margin: 0, paddingLeft: 16, paddingBottom: 10, color: "var(--text-primary)" }}>Recent orders</h3>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          gap: 16,
        }}
      >
        <div style={{ flex: 1 }}>
          <div
            className="pos-scroll"
            style={{
              maxHeight: "calc(100vh - 180px)",
              overflowY: "auto",
              paddingRight: 8,
            }}
          >
            <div style={{ display: "flex", flexDirection: "column", gap: 24, marginBottom: 50 }}>

              {Object.entries(groupedTables).map(
                ([categoryName, categoryTables]) => (
                  <div key={categoryName}>

                    {/* CATEGORY HEADER */}
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: 14,
                        marginBottom: 10,
                        paddingBottom: 8,
                        borderBottom: "1px solid var(--border-color)",
                        opacity: 0.9,
                        color: "var(--accent-warning)",
                        position: "sticky",
                        top: 0,
                        background: "var(--bg-primary)",
                        zIndex: 2,
                      }}
                    >
                      {categoryName} ({categoryTables.length})
                    </div>

                    {/* CATEGORY TABLE GRID */}
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(7, 85px)",
                        gap: 10,
                        paddingTop: 4,
                      }}
                    >
                      {categoryTables.map(t => {
                        const order = getActiveOrderForTable(t.name);
                        const summary = order ? summaries[order.id] : null;

                        return (
                          <div
                            key={t.id}
                            onClick={
                              t.status === "MAINTENANCE"
                                ? undefined
                                : () => onSelectTable(t)
                            }
                            style={{
                              width: 85,
                              height: 65,
                              background: TABLE_COLORS[t.status],
                              color: "#fff",
                              position: "relative",
                              cursor:
                                t.status === "MAINTENANCE"
                                  ? "not-allowed"
                                  : "pointer",
                              opacity:
                                t.status === "MAINTENANCE"
                                  ? 0.5
                                  : 1,
                              borderRadius: 6,
                              display: "flex",
                              flexDirection: "column",
                              alignItems: "center",
                              justifyContent: "center",
                              userSelect: "none",
                            }}
                          >
                            {/* ⭐ PREMIUM BADGE */}
                            {t.isPremium && (
                              <div
                                style={{
                                  position: "absolute",
                                  top: 6,
                                  left: 6,
                                  fontSize: 14,
                                  color: "#ffd700",
                                }}
                                title="Premium Table"
                              >
                                ⭐
                              </div>
                            )}

                            {/* 🟠 PREPARING */}
                            {summary && summary.pendingItems > 0 && (
                              <CookingPot
                                size={14}
                                color="var(--accent-warning)"
                                style={{
                                  position: "absolute",
                                  top: 6,
                                  right: 6,
                                }}
                              />
                            )}

                            {/* 🔵 READY NOTIFY */}
                            {order &&
                              ["OCCUPIED", "BILLING"].includes(t.status) &&
                              summary &&
                              summary.isReady &&
                              !summary.isCapNotified && (
                                <button
                                  onClick={async e => {
                                    e.stopPropagation();
                                    await notifyCaptainApi(order.id);
                                    await loadSummariesForOrders([order.id], true);
                                  }}
                                  style={{
                                    position: "absolute",
                                    top: 6,
                                    right: 6,
                                    background: "transparent",
                                    border: "none",
                                    cursor: "pointer",
                                    padding: 0,
                                  }}
                                >
                                  <CookingPot
                                    size={16}
                                    color={ORDER_COLORS.READY}
                                    style={{
                                      animation:
                                        "pulse-ready 1.2s ease-in-out infinite",
                                    }}
                                  />
                                </button>
                              )}

                            <div style={{ fontWeight: 600, fontSize: 12 }}>
                              {t.name}
                            </div>
                            <small style={{ fontSize: 10 }}>
                              {t.status}
                            </small>
                            <small style={{ fontSize: 10, opacity: 0.8 }}>
                              {order ? `#${order.sequence}` : "#"}
                            </small>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )
              )}

            </div>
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
                style={{
                  borderRadius: 8,
                  border: "1px solid var(--accent-warning)",
                  color: "var(--text-primary)",
                  background: "transparent",
                  cursor: "pointer",
                  padding: "6px 12px",
                }}
                onClick={() =>
                  setPage(p => Math.max(0, p - 1))
                }
              >
                ⬅ Prev
              </button>

              <span style={{ fontSize: 12, opacity: 0.7, color: "var(--text-secondary)" }}>
                Page {page + 1} / {totalPages}
              </span>

              <button
                disabled={page >= totalPages - 1}
                style={{
                  borderRadius: 8,
                  border: "1px solid var(--accent-warning)",
                  color: "var(--text-primary)",
                  background: "transparent",
                  cursor: "pointer",
                  padding: "6px 12px",
                }}
                onClick={() =>
                  setPage(p =>
                    Math.min(totalPages - 1, p + 1)
                  )
                }
              >
                Next ➡
              </button>
            </div>
          )}
        </div>

        <div style={{ flex: 0.56 }}>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
            }}
          >
            {pagedRecentOrders.length === 0 && (
              <p style={{ 
                opacity: 0.6,
                marginTop: 4,
                marginBottom: 0,
                color: "var(--text-secondary)"
              }}>
                No completed / cancelled orders
              </p>
            )}

            {pagedRecentOrders.map(o => (
              <button
                key={o.id}
                onClick={() => onSelectTodayOrder(o)}
                style={{
                  textAlign: "left",
                  padding: 10,
                  border: "1px solid var(--border-color)",
                  background: "var(--bg-secondary)",
                  color: "var(--text-primary)",
                  cursor: "pointer",
                  borderRadius: 8,
                }}
              >
                <strong>
                  Table {o.tableNo} – {o?.id ? `#${o.sequence}` : "-"}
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
                        ORDER_COLORS[o.status] ?? "var(--text-tertiary)",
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
                style={{
                  borderRadius: 8,
                  border: "1px solid var(--accent-warning)",
                  color: "var(--text-primary)",
                  background: "transparent",
                  cursor: "pointer",
                  padding: "6px 12px",
                }}
                onClick={() =>
                  setRecentPage(p => Math.max(0, p - 1))
                }
              >
                ⬅ Prev
              </button>

              <span style={{ fontSize: 12, opacity: 0.7, color: "var(--text-secondary)" }}>
                Page {recentPage + 1} / {recentTotalPages}
              </span>

              <button
                disabled={
                  recentPage >= recentTotalPages - 1
                }
                style={{
                  borderRadius: 8,
                  border: "1px solid var(--accent-warning)",
                  color: "var(--text-primary)",
                  background: "transparent",
                  cursor: "pointer",
                  padding: "6px 12px",
                }}
                onClick={() =>
                  setRecentPage(p =>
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