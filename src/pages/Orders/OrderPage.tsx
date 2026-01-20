import React, { useState } from "react";
import { MenuPanel } from "./MenuPanel";
import { OrderPanel } from "./OrderPanel";
import { TableGrid } from "./TableGrid";
import { useTableStore } from "@/store/table.store";
import { useOrderStore } from "@/store";
import { ParcelEntryPanel } from "./ParcelEntryPanel";
import { CancelledOrderView } from "./CancelledOrderView";
import { CompletedOrderView } from "./CompletedOrderView";
import { useBillingStore } from "@/store/billing.store";

type OrderMode = "DINE_IN" | "PARCEL" | "DELIVERY";

export default function OrderPage() {
  const { order } = useOrderStore();
  const { selectedTable } = useTableStore();
  const [mode, setMode] = useState<OrderMode>("DINE_IN");

  const { bill } = useBillingStore();
  const isCompleted = order?.status === "COMPLETED";
  const isCancelled = order?.status === "CANCELLED";
  const orderType = order?.orderType;

  const modeButtonStyle = (active: boolean) => ({
    position: "relative" as const,
    padding: "8px 14px",
    background: "transparent",
    color: active ? "#fff" : "#aaa",
    border: "none",
    cursor: "pointer",
    fontWeight: active ? 600 : 400,
  });

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        flex: 1,
        width: "100%",
      }}
    >
      {/* ───────── MODE TABS (STICKY, ALWAYS ON TOP) ───────── */}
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
          width: "100%",
        }}
      >
        {!order && (
          <>
            {/* DINE IN */}
            <button
              onClick={() => setMode("DINE_IN")}
              style={modeButtonStyle(mode === "DINE_IN")}
            >
              Dine In
              {mode === "DINE_IN" && (
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: -8,
                    height: 2,
                    background: "#4caf50",
                  }}
                />
              )}
            </button>

            {/* PARCEL */}
            <button
              onClick={() => setMode("PARCEL")}
              style={modeButtonStyle(mode === "PARCEL")}
            >
              Parcel
              {mode === "PARCEL" && (
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: -8,
                    height: 2,
                    background: "#4caf50",
                  }}
                />
              )}
            </button>

            {/* DELIVERY */}
            <button
              onClick={() => setMode("DELIVERY")}
              style={modeButtonStyle(mode === "DELIVERY")}
            >
              Delivery
              {mode === "DELIVERY" && (
                <span
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    bottom: -8,
                    height: 2,
                    background: "#4caf50",
                  }}
                />
              )}
            </button>
          </>
        )}

        {/* BACK BUTTON WHEN ORDER OPEN */}
        {order && (
          <button
            onClick={() => {
              useOrderStore.getState().reset();
              useBillingStore.getState().reset();
              useTableStore.getState().reset();
              setMode(orderType as OrderMode);
            }}
            style={{
              background: "transparent",
              color: "#fff",
              border: "none",
              cursor: "pointer",
            }}
          >
            ← Go to Orders
          </button>
        )}
      </div>

      {/* ───────── PAGE CONTENT (NO SCROLL HERE) ───────── */}
      <div
        style={{
          display: "flex",
          flex: 1,
          width: "100%",
        }}
      >
        {/* DINE IN */}
        {mode === "DINE_IN" && !selectedTable && !order && (
          <TableGrid />
        )}

        {/* PARCEL / DELIVERY */}
        {mode !== "DINE_IN" && !order && (
          <ParcelEntryPanel mode={mode} />
        )}

        {/* ACTIVE ORDER */}
        {order && !bill && !isCompleted && !isCancelled && (
          <>
            <MenuPanel />
            <OrderPanel />
          </>
        )}

        {/* BILLING */}
        {order && bill && !isCompleted && !isCancelled && (
          <OrderPanel />
        )}

        {/* HISTORY */}
        {order && isCompleted && <CompletedOrderView />}
        {order && isCancelled && <CancelledOrderView />}
      </div>
    </div>
  );
}