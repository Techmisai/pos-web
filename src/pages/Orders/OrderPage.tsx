import React, { useEffect, useState } from "react";
import { MenuPanel } from "./MenuPanel";
import { OrderPanel } from "./OrderPanel";
import { TableGrid } from "./TableGrid";
import { ParcelEntryPanel } from "./ParcelEntryPanel";
import { CancelledOrderView } from "./CancelledOrderView";
import { CompletedOrderView } from "./CompletedOrderView";
import { CurrentOrderDialog } from "./CurrentOrderDialog";
import { useTableStore } from "@/store/table.store";
import { useOrderStore } from "@/store";
import { useBillingStore } from "@/store/billing.store";
import { useLocation } from "react-router-dom";

type OrderMode = "DINE_IN" | "PARCEL" | "DELIVERY";

export default function OrderPage() {
  const { order, showOrderDialog, closeOrderDialog } =
    useOrderStore();

  const { selectedTable } = useTableStore();
  const { bill } = useBillingStore();
  const location = useLocation();

  const [mode, setMode] =
    useState<OrderMode>("DINE_IN");

  const isCompleted =
    order?.status === "COMPLETED";
  const isCancelled =
    order?.status === "CANCELLED";
  const orderType = order?.orderType;

  const modeButtonStyle = (active: boolean) => ({
    padding: "8px 14px",
    background: "transparent",
    color: active ? "#fff" : "#aaa",
    border: "none",
    cursor: "pointer",
    fontWeight: active ? 600 : 400,
  });

  /* ───────── ROUTE INTENT (Delivery → Orders) ───────── */
  useEffect(() => {
    if (location.state?.orderMode) {
      setMode(location.state.orderMode);
      window.history.replaceState(
        {},
        document.title,
        location.pathname
      );
    }
  }, [location.state, location.pathname]);

  useEffect(() => {
    if (
      order?.orderType === "DELIVERY" &&
      order.status !== "COMPLETED" &&
      order.status !== "CANCELLED"
    ) {

      useOrderStore.getState().reset();
      setMode("DELIVERY");
    }
  }, [order]);

  return (
    <>
      <div className="order-page-root">
        {/* ───────── TOP BAR ───────── */}
        <div
          style={{
            position: "sticky",
            top: 0,
            zIndex: 1000,
            display: "flex",
            gap: 16,
            padding: "8px 12px",
            background: "#242424",
            borderBottom: "1px solid #333",
          }}
        >
          {!order && (
            <>
              <button
                onClick={() => setMode("DINE_IN")}
                style={modeButtonStyle(
                  mode === "DINE_IN"
                )}
              >
                Dine In
              </button>

              <button
                onClick={() => setMode("PARCEL")}
                style={modeButtonStyle(
                  mode === "PARCEL"
                )}
              >
                Parcel
              </button>

              <button
                onClick={() => setMode("DELIVERY")}
                style={modeButtonStyle(
                  mode === "DELIVERY"
                )}
              >
                Delivery
              </button>
            </>
          )}

          {order && (
            <button
              onClick={() => {
                useOrderStore
                  .getState()
                  .reset();
                useBillingStore
                  .getState()
                  .reset();
                useTableStore
                  .getState()
                  .reset();
                setMode(orderType as OrderMode);
              }}
            >
              ← Go to Orders
            </button>
          )}
        </div>

        {/* ───────── MAIN CONTENT ───────── */}
        <div className="order-page-content">
          {mode === "DINE_IN" &&
            !selectedTable &&
            !order && <TableGrid />}

          {mode !== "DINE_IN" &&
            !order && (
              <ParcelEntryPanel mode={mode} />
            )}

          {order &&
            !bill &&
            !isCompleted &&
            !isCancelled && (
              <>
                <MenuPanel />
                <OrderPanel />
              </>
            )}

          {order &&
            bill &&
            !isCompleted &&
            !isCancelled && (
              <OrderPanel />
            )}

          {order &&
            isCompleted && (
              <CompletedOrderView />
            )}

          {order &&
            isCancelled && (
              <CancelledOrderView />
            )}
        </div>
      </div>

      {/* ───────── CURRENT ORDER DIALOG ───────── */}
      {showOrderDialog && (
        <CurrentOrderDialog
          onClose={closeOrderDialog}
        />
      )}
    </>
  );
}