import { create } from "zustand";
import { Order, OrderItem, OrderType } from "@/domain";
import { createOrder, addItemToOrder, getTodayActiveOrders } from "@/api";
import { cancelOrderApi } from "@/api";
import { useTableStore } from "./table.store";
import { useMenuStore } from "./menu.store";

interface OrderState {
  order: Order | null;
  items: OrderItem[];
  activeOrders: Order[];
  createNewOrder: (type: OrderType, tableNo?: string) => Promise<Order>;

  addItem: (menuItemId: string, qty: number) => Promise<void>;
  cancelOrder: (reason: string) => Promise<void>;
  loadOrder: (order: Order, items: OrderItem[]) => Promise<void>;
  loadActiveOrders: () => Promise<void>;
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
    const { order } = get();
    if (!order) return;

    await addItemToOrder(order.id, menuItemId, qty);

    let markOccupied = false;

    set((state) => {
      const existing = state.items.find(
        (i) => i.menuItemId === menuItemId
      );

      const menuItem = useMenuStore.getState().items.find(m => m.id === menuItemId);

      if (!existing) {
        markOccupied = state.items.length === 0;
        return {
          items: [
            ...state.items,
            {
              id: crypto.randomUUID(),
              orderId: order.id,
              menuItemId,
              qty: 1,
              price: menuItem?.price ?? 0,
            },
          ],
        };
      }

      return {
        items: state.items.map((i) =>
          i.menuItemId === menuItemId
            ? { ...i, qty: i.qty + 1 }
            : i
        ),
      };
    });

    if (markOccupied) {
      const { selectedTable, setStatus } = useTableStore.getState();
      if (selectedTable) {
        await setStatus(selectedTable.id, "OCCUPIED");
      }
    }
  },

  cancelOrder: async (reason: string) => {
    const { order } = get();
    if (!order) return;

    await cancelOrderApi(order.id, reason);
    set({ order: null, items: [] });
  },

  loadOrder: async (order: Order, items: OrderItem[]) => {
    set({ order, items });
  },

  loadActiveOrders: async () => {
    const res = await getTodayActiveOrders();
    set({ activeOrders: res.data ?? [] });
  },

  reset: () => set({ order: null, items: [] }),
}));