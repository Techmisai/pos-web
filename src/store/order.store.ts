import { create } from "zustand";
import { Order, OrderItem, OrderType } from "@/domain";
import { createOrder, addItemToOrder } from "@/api";

interface OrderState {
  order: Order | null;
  items: OrderItem[];
  createNewOrder: (type: OrderType, tableNo?: string) => Promise<void>;
  addItem: (menuItemId: number, qty: number) => Promise<void>;
  reset: () => void;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  order: null,
  items: [],

  createNewOrder: async (type, tableNo) => {
    const res = await createOrder(type, tableNo);
    set({ order: res.data, items: [] });
  },

  addItem: async (menuItemId, qty) => {
    const { order } = get();
    if (!order) return;

    const res = await addItemToOrder(order.id, menuItemId, qty);
    set((s) => ({ items: [...s.items, res.data] }));
  },

  reset: () => set({ order: null, items: [] }),
}));