import React, { useEffect, useState, useCallback } from "react";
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
import { useSettingsStore } from "@/store/settings.store";

import { createOrder } from "@/api/orders.api";
import { getPriceTypes } from "@/api/priceType.api"; // NEW

import { useLocation } from "react-router-dom";
import { OrderType, PriceType } from "@/domain";

export default function OrderPage() {
  const {
    order,
    showOrderDialog,
    closeOrderDialog,
    reset,
    loadOrder,
    activeOrders,
    currentOrderMode,
    setOrderMode,
  } = useOrderStore();

  const { selectedTable } = useTableStore();
  const { bill } = useBillingStore();
  const { classicUi, loadClassicUi } = useSettingsStore();

  const [viewingHistory, setViewingHistory] = useState(false);
  const [priceTypes, setPriceTypes] = useState<PriceType[]>([]);

  const location = useLocation();

  // ========== ORDER TYPE STATE ==========
  const [orderType, setOrderType] = useState<OrderType>(
    (location.state?.orderType as OrderType) ?? "QO"
  );

  const isCompleted = order?.status === "COMPLETED";
  const isCancelled = order?.status === "CANCELLED";
  const isMerged = order?.status === "MERGED";

  // ========== LOAD SETTINGS ==========
  useEffect(() => {
    loadClassicUi();
  }, []);

  // ========== LOAD PRICE TYPES ==========
  useEffect(() => {
    const fetchPriceTypes = async () => {
      try {
        const res = await getPriceTypes();
        setPriceTypes(res.data);
      } catch (err) {
        console.error("Failed to load price types", err);
      }
    };
    fetchPriceTypes();
  }, []);

  // ========== CLEAR LOCATION STATE ==========
  useEffect(() => {
    if (location.state?.orderType) {
      window.history.replaceState({}, document.title, location.pathname);
    }
  }, [location.state, location.pathname]);

  // ========== HANDLE DELIVERY ORDERS ==========
  useEffect(() => {
    if (
      order?.orderType === "DELIVERY" &&
      order.status !== "COMPLETED" &&
      order.status !== "CANCELLED"
    ) {
      reset();
      setOrderType("DELIVERY");
    }
  }, [order, reset]);

  // ========== AUTO-CREATE NEXT QO ORDER ==========
  useEffect(() => {
    if (!order) return;
    if (order.orderType !== "QO") return;
    if (order.status !== "COMPLETED") return;
    if (viewingHistory) return;

    const startNextOrder = async () => {
      const currentMode = order.orderMode || "REGULAR";

      const emptyOrder = activeOrders.find(
        (o) =>
          o.orderType === "QO" &&
          o.status === "CREATED" &&
          (o.orderMode === currentMode || o.qoType === order.qoType)
      );

      if (emptyOrder) {
        loadOrder(emptyOrder, []);
        return;
      }

      const res = await createOrder("QO", undefined, currentMode);
      loadOrder(res.data, []);
    };

    startNextOrder();
  }, [order?.status, viewingHistory, activeOrders, loadOrder]);

  // ========== HANDLE ORDER TYPE CHANGE ==========
  const handleOrderTypeChange = useCallback((type: OrderType) => {
    setOrderType(type);
    if (type === "QO") {
      setOrderMode("REGULAR");
    }
  }, [setOrderMode]);

  // ========== HANDLE ORDER MODE CHANGE ==========
  const handleOrderModeChange = useCallback(async (mode: string) => {
    if (order) {
      await setOrderMode(mode);
    }
  }, [order, setOrderMode]);

  const UI = classicUi;

  return (
    <>
      <div className="order-page-root">
        <div className="order-page-content">
          {/* ========== NO ORDER - SHOW SELECTORS ========== */}
          {!order && (
            <>
              {orderType === "DINE_IN" && !selectedTable && (
                <TableGrid />
              )}

              {orderType !== "DINE_IN" && (
                <QOEntryPanel
                  mode={orderType}
                  setViewingHistory={setViewingHistory}
                />
              )}
            </>
          )}

          {/* ========== ACTIVE ORDER ========== */}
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

          {/* ========== COMPLETED ORDER ========== */}
          {order && isCompleted && (
            <CompletedOrderView setViewingHistory={setViewingHistory} />
          )}

          {/* ========== CANCELLED ORDER ========== */}
          {order && isCancelled && <CancelledOrderView />}

          {/* ========== MERGED ORDER ========== */}
          {order && isMerged && <MergedOrderView />}
        </div>

        {/* ========== BOTTOM BAR - TYPE & MODE SELECTOR ========== */}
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
            <OrderTypeSelector
              value={orderType}
              onChange={handleOrderTypeChange}
              orderMode={currentOrderMode}
              onOrderModeChange={handleOrderModeChange}
              availableModes={priceTypes}
            />
          </div>
        )}
      </div>

      {/* ========== ORDER DIALOG ========== */}
      {showOrderDialog && (
        <CurrentOrderDialog onClose={closeOrderDialog} />
      )}
    </>
  );
}