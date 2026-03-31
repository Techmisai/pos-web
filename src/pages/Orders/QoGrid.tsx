import React, { useEffect, useState } from "react";
import { useOrderStore } from "@/store";
import { getBillByOrder } from "@/api/billing.api";
import { useBillingStore } from "@/store/billing.store";
import { useKitchenStore } from "@/store";
import { CookingPot } from "lucide-react";
import { notifyCaptainApi } from "@/api/kitchen.api";
import { useNavigate } from "react-router-dom";
import { QODialog } from "./QODialog";
import { Package, ShoppingBag } from "lucide-react";
import { useSettingsStore } from "@/store/settings.store";

const ORDER_COLORS: Record<string, string> = {
  CREATED: "#546e7a",
  BILLING: "#e99817",
  READY: "#0604ac",
  COMPLETED: "#2e7d32",
  CANCELLED: "#424242",
  MERGED: "#f4f800",
};

/* ───────── GRID CONSTANTS ───────── */
const CARD_WIDTH = 150;
const CARD_GAP = 8;
const GRID_COLUMNS = 4;
const GRID_WIDTH =
  GRID_COLUMNS * CARD_WIDTH +
  (GRID_COLUMNS - 1) * CARD_GAP;

const ORDERS_PER_PAGE = 11;
const RECENT_PER_PAGE = 5;

export function QOEntryPanel({
  mode,
  setViewingHistory
}: {
  mode: "QO" | "DELIVERY";
  setViewingHistory: (v: boolean) => void;
}) {
  const {
    createNewOrder,
    activeOrders,
    loadActiveOrders,
    loadOrder,
    loadOrderWithBill,
  } = useOrderStore();

  const { loadBill } = useBillingStore();
  const {
    summaries,
    loadSummariesForOrders,
  } = useKitchenStore();

  const [page, setPage] = useState(0);
  const [recentPage, setRecentPage] = useState(0);

  const [showDialog, setShowDialog] = useState(false);

  const qoTypeSetting = useSettingsStore((s: any) => s.qoType);
  const loadQoType = useSettingsStore((s: any) => s.loadQoType);

  useEffect(() => {
    loadActiveOrders();
  }, [mode]);

  useEffect(() => {
    loadQoType?.();
  }, []);

  useEffect(() => {
    setPage(0);
    setRecentPage(0);
  }, [activeOrders.length, mode]);

  useEffect(() => {
    const ids = activeOrders
      .filter(
        o =>
          o.orderType === mode &&
          !["COMPLETED", "CANCELLED", "MERGED"].includes(o.status)
      )
      .map(o => o.id);

    if (ids.length) {
      loadSummariesForOrders(ids, true);
    }
  }, [activeOrders, mode]);

  const orders = activeOrders.filter(
    (o) => o.orderType === mode
  );

  const active = orders.filter(
    (o) => !["COMPLETED", "CANCELLED", "MERGED"].includes(o.status)
  );

  const history = orders
    .filter((o) => ["COMPLETED", "CANCELLED", "MERGED"].includes(o.status))
    .sort(
      (a, b) =>
        new Date(b.createdAt).getTime() -
        new Date(a.createdAt).getTime()
  );

  const totalPages = Math.ceil(
    active.length / ORDERS_PER_PAGE
  );

  const pagedOrders = active.slice(
    page * ORDERS_PER_PAGE,
    page * ORDERS_PER_PAGE + ORDERS_PER_PAGE
  );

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
    if (mode === "QO") {

      if (qoTypeSetting === 1) {
        const order = await createNewOrder(
          "QO",
          undefined,
          "PARCEL"
        );
        loadOrder(order, []);
        return;
      }

      if (qoTypeSetting === 2) {
        const order = await createNewOrder(
          "QO",
          undefined,
          "REGULAR"
        );
        loadOrder(order, []);
        return;
      }
    }

    setShowDialog(true);
    return;
  };

  const navigate = useNavigate();

  const onSelectOrder = async (o: any) => {
    const isReadOnly = o.status === "COMPLETED" || o.status === "CANCELLED";

    if (isReadOnly) {
      setViewingHistory(true);
    }

    /* ───── DELIVERY ───── */
    if (mode === "DELIVERY") {
      if (isReadOnly) {

        await loadOrderWithBill(o.id);
        return;
      }

      await loadOrderWithBill(o.id);
      navigate(`/delivery/${o.id}`);

      return;
    }

    /* ───── PARCEL / DINE-IN ───── */

    loadOrder(o, o.items ?? []);

    const billRes = await getBillByOrder(o.id);
    loadBill(billRes.data ?? null);

    const index = active.findIndex((x) => x.id === o.id);
    if (index !== -1) {
      setPage(Math.floor(index / ORDERS_PER_PAGE));
    }
  };
  
  useEffect(() => {

    const handleKeyDown = async (e: KeyboardEvent) => {

      if (showDialog) return;

      const target = e.target as HTMLElement;
      const tag = target?.tagName?.toLowerCase();

      if (
        tag === "input" ||
        tag === "textarea" ||
        target?.isContentEditable
      ) {
        return;
      }

      /* ENTER → create order */

      if (e.key === "Enter") {
        e.preventDefault();
        onCreate();
        return;
      }

      /* . → toggle QO type */

      if (e.key === "." && mode === "QO") {

        e.preventDefault();

        const currentOrder = useOrderStore.getState().order;

        if (!currentOrder) return;
        if (currentOrder.orderType !== "QO") return;

        const nextType =
          currentOrder.qoType === "PARCEL"
            ? "REGULAR"
            : "PARCEL";

        const { loadOrderWithBill, createNewOrder } = useOrderStore.getState();

        /* try existing */

        const existing = activeOrders.find(
          (o) =>
            o.orderType === "QO" &&
            o.qoType === nextType &&
            o.status === "CREATED"
        );

        if (existing) {
          await loadOrderWithBill(existing.id);
          return;
        }

        /* create new */

        const order = await createNewOrder(
          "QO",
          undefined,
          nextType
        );

        await loadOrderWithBill(order.id);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };

  }, [mode, qoTypeSetting, showDialog, activeOrders]);

  useEffect(() => {
    loadActiveOrders();

    const interval = setInterval(async () => {
      await loadActiveOrders();

      const ids = useOrderStore
        .getState()
        .activeOrders
        .filter(
          o =>
            o.orderType === mode &&
            !["COMPLETED", "CANCELLED", "MERGED"].includes(o.status)
        )
        .map(o => o.id);

      if (ids.length > 0) {
        await loadSummariesForOrders(ids, true);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [mode]);

  return (
    <div style={{ flex: 1, padding: 16, width: "100%" }}>
      {/* ───────── HEADERS ───────── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.78fr 1fr",
          gap: 16,
          marginBottom: 12,
        }}
      >
        <h3 style={{ margin: 0, color: "var(--text-primary)" }}>
          {mode === "QO" ? "QO Orders" : "Delivery Orders"}
        </h3>

        <h3 style={{ margin: 0, paddingBottom: 10, color: "var(--text-primary)" }}>
          Recent orders
        </h3>
      </div>

      {/* ───────── MAIN ROW ───────── */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.78fr 1fr",
          gap: 16,
        }}
      >
        {/* ───── LEFT: ACTIVE ───── */}
        <div>
          {active.length === 0 && mode.toLowerCase() === "delivery" && (
            <p style={{ opacity: 0.6, color: "var(--text-secondary)" }}>
              No active {mode.toLowerCase()} orders
            </p>
          )}

          {/* GRID + PAGINATION CONTAINER */}
          <div style={{ width: GRID_WIDTH }}>
            {/* GRID */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${GRID_COLUMNS}, ${CARD_WIDTH}px)`,
                columnGap: CARD_GAP,
                rowGap: 12,
                justifyContent: "flex-start",
              }}
            >
              {/* CREATE CARD – QO ONLY */}
              {mode === "QO" && (
                <button
                  onClick={onCreate}
                  className="create-order-btn"
                  style={{
                    width: CARD_WIDTH,
                    minHeight: 85,
                    padding: 12,
                    paddingBottom: 22,
                    background: "var(--bg-tertiary)",
                    color: "var(--text-secondary)",
                    cursor: "pointer",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    border: "2px dashed var(--border-color)",
                  }}
                >
                  <div style={{ fontSize: 28 }}>+</div>
                  <div style={{ fontSize: 13 }}>Create Order</div>
                </button>
              )}

              {pagedOrders.map((o) => {
                const summary = summaries[o.id];

                return (
                  <button
                    key={o.id}
                    onClick={() => onSelectOrder(o)}
                    style={{
                      width: CARD_WIDTH,
                      minHeight: 85,
                      padding: 12,
                      textAlign: "left",
                      background: ORDER_COLORS[o.status],
                      color: "#fff",
                      border: "1px solid var(--border-color)",
                      position: "relative",
                      cursor: "pointer",
                    }}
                  >
                    {o.qoType === "PARCEL" && (
                      <Package
                        size={14}
                        style={{
                          position: "absolute",
                          top: 8,
                          left: 10,
                          color: "#fff",
                        }}
                      />
                    )}

                    {o.qoType === "REGULAR" && (
                      <ShoppingBag
                        size={14}
                        style={{
                          position: "absolute",
                          top: 8,
                          left: 10,
                          color: "#fff",
                        }}
                      />
                    )}

                    {/* 🟠 PREPARING */}
                    {summary?.pendingItems > 0 && (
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

                    {/* 🔵 READY – notify captain */}
                    {summary &&
                      summary.isReady &&
                      !summary.isCapNotified && (
                        <button
                          onClick={async (e) => {
                            e.stopPropagation();
                            await notifyCaptainApi(o.id);
                            await loadSummariesForOrders([o.id], true);
                          }}
                          style={{
                            position: "absolute",
                            top: 6,
                            right: 6,
                            background: "transparent",
                            border: "none",
                            padding: 0,
                            cursor: "pointer",
                          }}
                        >
                          <CookingPot
                            size={16}
                            color="var(--accent-primary)"
                            style={{
                              animation:
                                "pulse-ready 1.2s ease-in-out infinite",
                            }}
                          />
                        </button>
                      )}

                      <strong style={{ color: "#fff" }}>
                        {mode === "QO" ? "QO" : mode} – {o?.id ? `#${o.sequence}` : "-"}
                      </strong>

                    <div
                      style={{
                        display: "flex",
                        gap: 6,
                        marginTop: 6,
                        fontSize: 12,
                        color: "rgba(255,255,255,0.9)",
                      }}
                    >
                      <span>{formatTime(o.createdAt)}</span>
                      <span>·</span>
                      <span>{o.status}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* PAGINATION */}
            {totalPages > 1 && (
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginTop: 30,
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
                    setPage((p) => Math.max(0, p - 1))
                  }
                >
                  ⬅ Prev
                </button>

                <span
                  style={{
                    fontSize: 12,
                    opacity: 0.7,
                    color: "var(--text-secondary)",
                  }}
                >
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
                    setPage((p) =>
                      Math.min(
                        totalPages - 1,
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

        {/* ───── RIGHT: RECENT ───── */}
        <div>
          {pagedRecentOrders.length === 0 && (
            <p style={{ opacity: 0.6, color: "var(--text-secondary)" }}>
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
                  border: "1px solid var(--border-color)",
                  background: "var(--bg-secondary)",
                  color: "var(--text-primary)",
                  cursor: "pointer",
                  borderRadius: 8,
                }}
              >
                <strong>
                  {mode} – {o?.id ? `#${o.sequence}` : "-"}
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
      <QODialog
        open={showDialog}
        onClose={() => setShowDialog(false)}
        onSelect={async (type) => {
          const order = await createNewOrder(
            "QO",
            undefined,
            type
          );
          loadOrder(order, []);
          setShowDialog(false);
        }}
      />
    </div>
  );
}