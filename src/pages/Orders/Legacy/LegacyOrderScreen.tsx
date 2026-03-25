import React, { useEffect } from "react";
import "./legacy.css";

import OrderGrid from "./components/OrderGrid";
import ShortcutBar from "./components/ShortcutBar";
import HeaderBar from "./components/HeaderBar";

import { useOrderStore, useMenuStore } from "@/store";
import { useBillingStore } from "@/store/billing.store";

import BillingPanelLegacy from "./BillingPanelLegacy";
import { BillingPanel } from "../BillingPanel";

import { usePOSShortcuts } from "../hooks/usePOSShortcuts";
import { loadOrCreateQOOrder } from "@/helper/qoOrderManager";

export default function LegacyOrderScreen() {
  const loadMenus = useMenuStore((s) => s.loadMenus);
  const loadActiveOrders = useOrderStore((s) => s.loadActiveOrders);
  const order = useOrderStore((s) => s.order);
  const cyclePriceModeStore = useOrderStore((s) => s.cyclePriceMode);
  const bill = useBillingStore((s) => s.bill);

  useEffect(() => {
    loadMenus();
    loadActiveOrders();

    const { order, setAssignments } = useOrderStore.getState();

    if (!order) {
      loadOrCreateQOOrder("REGULAR");
      return;
    }

    const authUser =
      JSON.parse(localStorage.getItem("user") || "null");

    if (authUser?.id) {
      setAssignments({
        cashierId: authUser.id,
      });
    }
  }, [loadMenus, loadActiveOrders]);

  useEffect(() => {
    const interval = setInterval(() => {
      useOrderStore.getState().loadActiveOrders();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  usePOSShortcuts({
    bill,
    remaining: bill ? 0 : 0,
    payments: [{ mode: "CASH", amount: bill?.total ?? 0 }],
    PAYMENT_MODES: ["CASH", "UPI", "CARD"],
    setShowPayments: () => {},

    sendToKitchen: async () => {
      const { order } = useOrderStore.getState();
      if (!order) return;

      await useOrderStore.getState().sendToKitchen();
      await useOrderStore.getState().loadOrderWithBill(order.id);
      await useOrderStore.getState().loadActiveOrders();
    },

    generateBill: async () => {
      const { order } = useOrderStore.getState();
      if (!order) return;

      await useBillingStore.getState().createBill(order.id);
      await useOrderStore.getState().loadOrderWithBill(order.id);
      await useOrderStore.getState().loadActiveOrders();
    },

    addPaymentRow: () => {},
    confirmPayment: () => {},

    goBackToOrders: () => {
      useOrderStore.getState().reset();
      useBillingStore.getState().reset();
    },

    clearOrderItems: async () => {
      await useOrderStore.getState().clearOrderItems();
    },

    cancelOrder: async (reason: string) => {
      await useOrderStore.getState().cancelOrder(reason);
      await useOrderStore.getState().loadActiveOrders();
    },

    updatePayment: () => {},

    toggleQoType: async () => {
      const { order } = useOrderStore.getState();
      if (!order || order.orderType !== "QO") return;

      const nextType =
        order.qoType === "PARCEL" ? "REGULAR" : "PARCEL";

      await loadOrCreateQOOrder(nextType);
      await useOrderStore.getState().loadActiveOrders();
    },

    orderType: order?.orderType,

    quickFinishOrder: async () => {
      const { order } = useOrderStore.getState();
      if (!order) return;

      let bill = useBillingStore.getState().bill;

      if (!bill) {
        bill = await useBillingStore.getState().createBill(order.id);
      }

      if (!bill) return;

      await useBillingStore.getState().pay(bill.total, "CASH");

      window.open(
        `http://localhost:3000/order/${bill.orderId}/receipt`,
        "_blank"
      );

      useBillingStore.getState().reset();

      if (order.orderType === "QO") {
        await loadOrCreateQOOrder(order.qoType!);
      } else {
        await useOrderStore.getState().createNewOrder("DINE_IN");
      }

      await useOrderStore.getState().loadActiveOrders();
    },

    cyclePriceMode: async () => {
      const store = useOrderStore.getState();
      const order = store.order;

      if (!order) return;

      if (order.orderType === "QO" && order.qoType === "PARCEL") {
        return;
      }

      store.cyclePriceMode();
    },

    premiumMode: false,
  });

  if (bill) {
    return (
      <div className="legacy-root">
        <BillingPanel />
      </div>
    );
  }

  return (
    <div className="legacy-root">
      <HeaderBar />

      <div className="legacy-body">
        <div className="legacy-left">
          <div className="legacy-grid">
            <OrderGrid />
          </div>

          <div className="legacy-footer">
            <ShortcutBar />
          </div>
        </div>

        <div className="legacy-right">
          <BillingPanelLegacy />
        </div>
      </div>
    </div>
  );
}