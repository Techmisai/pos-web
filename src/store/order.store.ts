import { create } from "zustand";
import { Order, OrderItem, OrderType } from "@/domain";
import {
  createOrder,
  addItemToOrder,
  getTodayActiveOrders,
  updateOrderItemQty,
} from "@/api";
import { cancelOrderApi } from "@/api";
import { useTableStore } from "./table.store";

interface OrderState {
  order: Order | null;
  items: OrderItem[];
  activeOrders: Order[];
  createNewOrder: (type: OrderType, tableNo?: string) => Promise<Order>;
  addItem: (menuItemId: string, qty: number) => Promise<void>;
  updateItemQty: (orderItemId: string, delta: 1 | -1) => Promise<void>;
  cancelOrder: (reason: string) => Promise<void>;
  loadOrder: (order: Order, items: OrderItem[]) => Promise<void>;
  loadActiveOrders: () => Promise<void>;
  showOrderDialog: boolean;
  openOrderDialog: () => void;
  closeOrderDialog: () => void;
  reset: () => void;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  order: null,
  items: [],
  activeOrders: [],

  createNewOrder: async (type, tableNo) => {
    const res = await createOrder(type, tableNo);
    set({ order: res.data, items: [] });
    return res.data;
  },

  addItem: async (menuItemId, qty) => {
    const { order, items } = get();
    if (!order) return;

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
        };
      }

      return { items: [...state.items, backendItem] };
    });

    if (isFirstItem) {
      const { selectedTable, setStatus } =
        useTableStore.getState();

      if (selectedTable) {
        await setStatus(selectedTable.id, "OCCUPIED");
      }
    }
  },

  updateItemQty: async (orderItemId, delta) => {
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
        };
      }

      return {
        items: state.items.map((i) =>
          i.id === orderItemId
            ? { ...i, qty: newQty }
            : i
        ),
      };
    });
  },

  cancelOrder: async (reason) => {
    const { order } = get();
    if (!order) return;
    await cancelOrderApi(order.id, reason);
    set({ order: null, items: [] });
  },

  loadOrder: async (order, items) => {
    set({ order, items });
  },

  loadActiveOrders: async () => {
    const res = await getTodayActiveOrders();
    set({ activeOrders: res.data ?? [] });
  },

  reset: () => set({ order: null, items: [] }),

  showOrderDialog: false,
  openOrderDialog: () => set({ showOrderDialog: true }),
  closeOrderDialog: () => set({ showOrderDialog: false }),
}));