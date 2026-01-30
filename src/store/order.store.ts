import { create } from "zustand";
import { Order, OrderItem, OrderType } from "@/domain";
import {
  createOrder,
  addItemToOrder,
  getTodayActiveOrders,
  updateOrderItemQty,
  getOrderWithBill,
  updateOrderStatus,
  completeDeliveryOrderApi,
} from "@/api";
import { cancelOrderApi } from "@/api";
import { sendToKitchenApi } from "@/api/kitchen.api";
import { useTableStore } from "./table.store";
import { useBillingStore } from "./billing.store";

interface OrderState {
  order: Order | null;
  items: OrderItem[];
  activeOrders: Order[];
  sentToKitchen: boolean;
  showOrderDialog: boolean;

  createNewOrder: (type: OrderType, tableNo?: string) => Promise<Order>;
  addItem: (menuItemId: string, qty: number) => Promise<void>;
  updateItemQty: (orderItemId: string, delta: 1 | -1) => Promise<void>;
  sendToKitchen: () => Promise<void>;
  cancelOrder: (reason: string) => Promise<void>;
  loadOrder: (order: Order, items: OrderItem[]) => Promise<void>;
  loadActiveOrders: () => Promise<void>;
  loadOrderWithBill: (orderId: string) => Promise<void>;
  updateStatus: (status: Order["status"]) => Promise<void>;
  openOrderDialog: () => void;
  closeOrderDialog: () => void;
  reset: () => void;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  order: null,
  items: [],
  activeOrders: [],
  sentToKitchen: false,

  createNewOrder: async (type, tableNo) => {
    const res = await createOrder(type, tableNo);
    set({
      order: res.data,
      items: [],
      sentToKitchen: false,
    });
    return res.data;
  },

  addItem: async (menuItemId, qty) => {
    const { order, items } = get();
    if (!order) return;

    if (
      order.orderType === "DELIVERY" &&
      order.source !== "POS"
    ) {
      throw new Error("External delivery orders cannot be edited");
    }

    const isFirstItem = items.length === 0;

    const res = await addItemToOrder(order.id, menuItemId, qty);
    const backendItem = res.data;

    set((state) => {
      const existing = state.items.find(
        (i) => i.id === backendItem.id
      );

      if (existing) {
        return {
          items: state.items.map((i) =>
            i.id === backendItem.id
              ? { ...i, qty: backendItem.qty }
              : i
          ),
          sentToKitchen: false,
        };
      }

      return {
        items: [...state.items, backendItem],
        sentToKitchen: false,
      };
    });

    if (isFirstItem && order.orderType === "DINE_IN") {
      const { selectedTable, setStatus } =
        useTableStore.getState();

      if (selectedTable) {
        await setStatus(selectedTable.id, "OCCUPIED");
      }
    }
  },

  updateItemQty: async (orderItemId, delta) => {
    const { order } = get();
    if (!order) return;

    if (
      order.orderType === "DELIVERY" &&
      order.source !== "POS"
    ) {
      throw new Error("External delivery orders cannot be edited");
    }

    await updateOrderItemQty(orderItemId, delta);

    set((state) => {
      const existing = state.items.find(
        (i) => i.id === orderItemId
      );
      if (!existing) return state;

      const newQty = existing.qty + delta;

      if (newQty <= 0) {
        return {
          items: state.items.filter(
            (i) => i.id !== orderItemId
          ),
          sentToKitchen: false,
        };
      }

      return {
        items: state.items.map((i) =>
          i.id === orderItemId
            ? { ...i, qty: newQty }
            : i
        ),
        sentToKitchen: false,
      };
    });
  },

  sendToKitchen: async () => {
    const { order, sentToKitchen, items } = get();
    if (!order || sentToKitchen || items.length === 0) return;
    await sendToKitchenApi(order.id);
    set({ sentToKitchen: true });
  },

  cancelOrder: async (reason) => {
    const { order } = get();
    if (!order) return;

    await cancelOrderApi(order.id, reason);
    set({
      order: null,
      items: [],
      sentToKitchen: false,
    });
  },

  loadOrder: async (order, items) => {
    set({ order, items, sentToKitchen: false });
  },

  loadActiveOrders: async () => {
    const res = await getTodayActiveOrders();
    set({ activeOrders: res.data ?? [] });
  },

  loadOrderWithBill: async (orderId: string) => {
    const res = await getOrderWithBill(orderId);

    set({
      order: res.data.order,
      items: res.data.items,
      sentToKitchen: false,
    });

    useBillingStore.getState().loadBill(res.data.bill);
  },

  updateStatus: async (status) => {
    const { order } = get();
    if (!order) return;

    await updateOrderStatus(order.id, status);

    set({
      order: {
        ...order,
        status,
      },
    });
  },

  reset: () =>
    set({
      order: null,
      items: [],
      sentToKitchen: false,
    }),

  showOrderDialog: false,
  openOrderDialog: () => set({ showOrderDialog: true }),
  closeOrderDialog: () => set({ showOrderDialog: false }),
}));