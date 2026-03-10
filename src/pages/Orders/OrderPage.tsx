import React, { useEffect, useState } from "react";
import { MenuPanel } from "./MenuPanel";
import { OrderPanel } from "./OrderPanel";
import { TableGrid } from "./TableGrid";
import { QOEntryPanel } from "./QoGrid";
import { CancelledOrderView } from "./CancelledOrderView";
import { CompletedOrderView } from "./CompletedOrderView";
import { CurrentOrderDialog } from "./CurrentOrderDialog";
import { OrderTypeSelector } from "./OrderTypeSelector";
import { MergedOrderView } from "./MergedOrderView";

import { useTableStore } from "@/store/table.store";
import { useOrderStore } from "@/store";
import { useBillingStore } from "@/store/billing.store";

import { createOrder } from "@/api/orders.api";

import { useLocation } from "react-router-dom";
import { OrderType } from "@/domain";

export default function OrderPage() {

  const {
    order,
    showOrderDialog,
    closeOrderDialog,
    reset,
    loadOrder,
    activeOrders,
  } = useOrderStore();

  const { selectedTable } = useTableStore();
  const { bill } = useBillingStore();
  const [viewingHistory, setViewingHistory] = useState(false);

  const location = useLocation();

  const [mode, setMode] = useState<OrderType>(
    (location.state?.orderMode as OrderType) ?? "QO"
  );

  const isCompleted = order?.status === "COMPLETED";
  const isCancelled = order?.status === "CANCELLED";
  const isMerged = order?.status === "MERGED";

  /* ───────────────────────────────────────────── */
  /* CLEAR NAVIGATION STATE */
  /* ───────────────────────────────────────────── */

  useEffect(() => {
    if (location.state?.orderMode) {
      window.history.replaceState({}, document.title, location.pathname);
    }
  }, [location.state, location.pathname]);

  /* ───────────────────────────────────────────── */
  /* DELIVERY MODE AUTO SWITCH */
  /* ───────────────────────────────────────────── */

  useEffect(() => {
    if (
      order?.orderType === "DELIVERY" &&
      order.status !== "COMPLETED" &&
      order.status !== "CANCELLED"
    ) {
      reset();
      setMode("DELIVERY");
    }
  }, [order, reset]);

  /* ───────────────────────────────────────────── */
  /* AUTO START NEXT QO ORDER */
  /* ───────────────────────────────────────────── */

  useEffect(() => {

    if (!order) return;

    if (order.orderType !== "QO") return;

    if (order.status !== "COMPLETED") return;

    if (viewingHistory) return;

    const startNextOrder = async () => {

      const qoType = order.qoType;

      /* try reuse CREATED order */

      const emptyOrder = activeOrders.find(
        (o) =>
          o.orderType === "QO" &&
          o.qoType === qoType &&
          o.status === "CREATED"
      );

      if (emptyOrder) {
        loadOrder(emptyOrder, []);
        return;
      }

      /* create new order */

      const res = await createOrder(
        "QO",
        undefined,
        qoType
      );

      loadOrder(res.data, []);
    };

    startNextOrder();

  }, [order?.status]);

  /* ───────────────────────────────────────────── */
  /* UI */
  /* ───────────────────────────────────────────── */

  return (
    <>
      <div className="order-page-root">
        <div className="order-page-content">

          {/* TABLE GRID (DINE-IN) */}

          {mode === "DINE_IN" && !selectedTable && !order && (
            <TableGrid />
          )}

          {/* QO ENTRY GRID */}

          {mode !== "DINE_IN" && !order && (
            <QOEntryPanel mode={mode} setViewingHistory={setViewingHistory} />
          )}

          {/* ACTIVE ORDER SCREEN */}

          {order &&
            !bill &&
            !isCompleted &&
            !isCancelled &&
            !isMerged && (
              <div
                style={{
                  display: "flex",
                  height: "100%",
                  width: "100%",
                }}
              >
                <div style={{ flex: 1, minWidth: 0 }}>
                  <MenuPanel />
                </div>

                <div style={{ flex: "0 0 460px", maxWidth: 460 }}>
                  <OrderPanel />
                </div>
              </div>
            )}

          {/* BILLING SCREEN */}

          {order &&
            bill &&
            !isCompleted &&
            !isCancelled &&
            !isMerged && (
              <OrderPanel />
            )}

          {/* COMPLETED SCREEN */}

        {order && isCompleted && (
          <CompletedOrderView setViewingHistory={setViewingHistory} />
        )}

          {/* CANCELLED */}

          {order && isCancelled && (
            <CancelledOrderView />
          )}

          {/* MERGED */}

          {order && isMerged && (
            <MergedOrderView />
          )}

        </div>

        {/* ORDER TYPE SELECTOR */}

        {!order && (
          <div
            style={{
              position: "sticky",
              bottom: 0,
              zIndex: 1000,
              padding: 8,
              background: "#121212",
              borderTop: "1px solid #333",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <OrderTypeSelector
              value={mode}
              onChange={setMode}
            />
          </div>
        )}
      </div>

      {/* CURRENT ORDER DIALOG */}

      {showOrderDialog && (
        <CurrentOrderDialog
          onClose={closeOrderDialog}
        />
      )}
    </>
  );
}