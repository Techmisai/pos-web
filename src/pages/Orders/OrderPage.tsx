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

import { useLocation } from "react-router-dom";
import { OrderType } from "@/domain";

export default function OrderPage() {
  const { order, showOrderDialog, closeOrderDialog, reset } =
    useOrderStore();

  const { selectedTable } = useTableStore();
  const { bill } = useBillingStore();
  const location = useLocation();

  const [mode, setMode] = useState<OrderType>(
    (location.state?.orderMode as OrderType) ?? "QO"
  );

  const isCompleted = order?.status === "COMPLETED";
  const isCancelled = order?.status === "CANCELLED";
  const isMerged = order?.status === "MERGED";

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

  return (
    <>
      <div className="order-page-root">
        <div className="order-page-content">

          {mode === "DINE_IN" && !selectedTable && !order && <TableGrid />}

          {mode !== "DINE_IN" && !order && (
            <QOEntryPanel mode={mode} />
          )}

          {/* ACTIVE ORDER */}
          {order && !bill && !isCompleted && !isCancelled && !isMerged && (
            <div style={{ display: "flex", height: "100%", width: "100%" }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <MenuPanel />
              </div>
              <div style={{ flex: "0 0 auto" }}>
                <OrderPanel />
              </div>
            </div>
          )}

          {/* BILLING */}
          {order && bill && !isCompleted && !isCancelled && !isMerged && (
            <OrderPanel />
          )}

          {/* COMPLETED */}
          {order && isCompleted && <CompletedOrderView />}

          {/* CANCELLED */}
          {order && isCancelled && <CancelledOrderView />}

          {/* MERGED */}
          {order && isMerged && <MergedOrderView />}

        </div>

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