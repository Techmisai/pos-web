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
import LegacyOrderScreen from "./Legacy/LegacyOrderScreen";

import { useTableStore } from "@/store/table.store";
import { useOrderStore } from "@/store";
import { useBillingStore } from "@/store/billing.store";

import { createOrder } from "@/api/orders.api";

import { useLocation } from "react-router-dom";
import { OrderType } from "@/domain";
import { useSettingsStore } from "@/store/settings.store";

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
  const { classicUi, loadClassicUi } = useSettingsStore();

  const [viewingHistory, setViewingHistory] = useState(false);

  const location = useLocation();

  const [mode, setMode] = useState<OrderType>(
    (location.state?.orderMode as OrderType) ?? "QO"
  );

  const isCompleted = order?.status === "COMPLETED";
  const isCancelled = order?.status === "CANCELLED";
  const isMerged = order?.status === "MERGED";

  useEffect(() => {
    loadClassicUi();
  }, []);

  useEffect(() => {
    if (location.state?.orderMode) {
      window.history.replaceState({}, document.title, location.pathname);
    }
  }, [location.state, location.pathname]);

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

  useEffect(() => {
    if (!order) return;
    if (order.orderType !== "QO") return;
    if (order.status !== "COMPLETED") return;
    if (viewingHistory) return;

    const startNextOrder = async () => {
      const qoType = order.qoType;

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

      const res = await createOrder("QO", undefined, qoType);
      loadOrder(res.data, []);
    };

    startNextOrder();
  }, [order?.status, viewingHistory, activeOrders, loadOrder]);

  const UI = classicUi;

  return (
    <>
      <div className="order-page-root">
        <div className="order-page-content">
          {!order && (
            <>
              {mode === "DINE_IN" && !selectedTable && (
                <TableGrid />
              )}

              {mode !== "DINE_IN" && (
                <QOEntryPanel
                  mode={mode}
                  setViewingHistory={setViewingHistory}
                />
              )}
            </>
          )}

          {order &&
            !isCompleted &&
            !isCancelled &&
            !isMerged &&
            (!UI ? (
              <LegacyOrderScreen />
            ) : (
              <>
                {!bill && (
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

                {bill && <OrderPanel />}
              </>
            ))}

          {order && isCompleted && (
            <CompletedOrderView setViewingHistory={setViewingHistory} />
          )}

          {order && isCancelled && <CancelledOrderView />}

          {order && isMerged && <MergedOrderView />}
        </div>

        {!order && (
          <div
            style={{
              position: "sticky",
              bottom: 0,
              zIndex: 1000,
              padding: 8,
              background: "var(--bg-primary)",
              borderTop: "1px solid var(--border-primary)",
              display: "flex",
              justifyContent: "center",
            }}
          >
            <OrderTypeSelector value={mode} onChange={setMode} />
          </div>
        )}
      </div>

      {showOrderDialog && (
        <CurrentOrderDialog onClose={closeOrderDialog} />
      )}
    </>
  );
}