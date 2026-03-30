import { create } from "zustand";
import { Order, OrderItem, OrderType, QOType } from "@/domain";
import {
  createOrder,
  mergeOrdersApi,
  addItemToOrder,
  getTodayActiveOrders,
  updateOrderItemQty,
  getOrderWithBill,
  updateOrderStatus,
  completeDeliveryOrderApi,
  deleteOrderItem,
  clearOrderItemsApi,
  setQoPriceModeApi,
  setOrderAssignmentsApi,
  addCustomItemToOrder
} from "@/api";
import { cancelOrderApi } from "@/api";
import { sendToKitchenApi } from "@/api/kitchen.api";
import { useTableStore } from "./table.store";
import { useBillingStore } from "./billing.store";
import { useKitchenStore } from "./kitchen.store";

interface OrderState {
  order: Order | null;
  items: OrderItem[];
  activeOrders: Order[];
  sentToKitchen: boolean;
  showOrderDialog: boolean;
  premiumMode: boolean;
  selfServiceMode: boolean;

  createNewOrder: (type: OrderType, tableNo?: string, qoType?: QOType) => Promise<Order>;
  mergeOrders: (sourceOrderId: string, targetOrderId: string) => Promise<void>;
  addItem: (menuItemId: string, qty: number) => Promise<void>;
  updateItemQty: (orderItemId: string, delta: 1 | -1) => Promise<void>;
  removeItem: (orderItemId: string) => Promise<void>;
  clearOrderItems: () => Promise<void>;
  sendToKitchen: () => Promise<void>;
  cancelOrder: (reason: string) => Promise<void>;
  loadOrder: (order: Order, items: OrderItem[]) => Promise<void>;
  loadActiveOrders: () => Promise<void>;
  loadOrderWithBill: (orderId: string) => Promise<void>;
  updateStatus: (status: Order["status"]) => Promise<void>;
  openOrderDialog: () => void;
  togglePremiumMode: () => void;
  toggleSelfServiceMode: () => void;
  setPremiumMode: (value: boolean) => void;
  setSelfServiceMode: (value: boolean) => void;
  cyclePriceMode: () => void;
  setAssignments: (payload: {
    cashierId?: string;
    waiterId?: string;
  }) => Promise<void>;
  addCustomItem: (
    name: string,
    price: number,
    qty: number
  ) => Promise<void>;
  closeOrderDialog: () => void;
  reset: () => void;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  order: null,
  items: [],
  activeOrders: [],
  sentToKitchen: false,
  premiumMode: false,
  selfServiceMode: false,

  createNewOrder: async (
      type,
      tableNo?,
      qoType?
    ) => {
      
    const res = await createOrder(type, tableNo, qoType);
    set({
      order: res.data,
      items: [],
      sentToKitchen: false,
    });
    return res.data;
  },

  mergeOrders: async (sourceOrderId, targetOrderId) => {
    await mergeOrdersApi(sourceOrderId, targetOrderId);

    const { activeOrders, order } = get();
    const updatedActive = activeOrders.filter(
      (o) => o.id !== sourceOrderId
    );

    set({ activeOrders: updatedActive });
    
    if (order?.id === sourceOrderId) {
      await get().loadOrderWithBill(targetOrderId);
    }
  },

  togglePremiumMode: () => {
    const { order } = get();
    const { selectedTable } = useTableStore.getState();

    if (order?.orderType === "QO" && order?.qoType === "PARCEL") {
      return;
    }

    if (order?.orderType === "DINE_IN" && selectedTable?.isPremium) {
      return;
    }

    set((state) => ({
      premiumMode: !state.premiumMode
    }));
  },

  setPremiumMode: (value) =>
    set({
      premiumMode: value
    }),

  toggleSelfServiceMode: () => {
    const { order } = get();

    if (order?.orderType === "QO" && order?.qoType === "PARCEL") {
      return;
    }

    set((state) => ({
      selfServiceMode: !state.selfServiceMode
    }));
  },

  setSelfServiceMode: (value) =>
    set({
      selfServiceMode: value
    }),

  cyclePriceMode: async () => {
    const { premiumMode, selfServiceMode, order } = get();

    if (!order) return;

    if (!premiumMode && !selfServiceMode) {
      set({
        selfServiceMode: true,
        premiumMode: false,
        order: { ...order, qoPriceMode: "SELF_SERVICE" }
      });

      await setQoPriceModeApi(order.id, "SELF_SERVICE");
      return;
    }

    if (selfServiceMode) {
      set({
        premiumMode: true,
        selfServiceMode: false,
        order: { ...order, qoPriceMode: "PREMIUM" }
      });

      await setQoPriceModeApi(order.id, "PREMIUM");
      return;
    }

    if (premiumMode) {
      set({
        premiumMode: false,
        selfServiceMode: false,
        order: { ...order, qoPriceMode: "NORMAL" }
      });

      await setQoPriceModeApi(order.id, "NORMAL");
    }
  },

  setAssignments: async ({ cashierId, waiterId }) => {
    const { order } = get();
    if (!order) return;

    await setOrderAssignmentsApi(order.id, {
      cashierId,
      waiterId,
    });
  },

  addItem: async (menuItemId, qty) => {
    const { order, items } = get();
    const { premiumMode, selfServiceMode } = get();
    if (!order) return;

    if (
      order.orderType === "DELIVERY" &&
      order.source !== "POS"
    ) {
      throw new Error("External delivery orders cannot be edited");
    }

    const isFirstItem = items.length === 0;

    const res = await addItemToOrder(
      order.id,
      menuItemId,
      qty,
      undefined,
      premiumMode,
      selfServiceMode 
    );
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

  addCustomItem: async (name, price, qty) => {
    const { order, items } = get();
    if (!order) return;

    if (
      order.orderType === "DELIVERY" &&
      order.source !== "POS"
    ) {
      throw new Error("External delivery orders cannot be edited");
    }

    const isFirstItem = items.length === 0;

    const res = await addCustomItemToOrder(
      order.id,
      name,
      price,
      qty
    );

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

  removeItem: async (orderItemId) => {
    const { order } = get();
    if (!order) return;

    if (
      order.orderType === "DELIVERY" &&
      order.source !== "POS"
    ) {
      throw new Error("External delivery orders cannot be edited");
    }

    await deleteOrderItem(orderItemId);

    set((state) => ({
      items: state.items.filter(
        (i) => i.id !== orderItemId
      ),
      sentToKitchen: false,
    }));
  },

  clearOrderItems: async () => {
    const { order } = get();
    if (!order) return;

    await clearOrderItemsApi(order.id);

    set({
      items: [],
      sentToKitchen: false,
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
      premiumMode: false,
      selfServiceMode: false
    });
  },

  loadOrder: async (order, items) => {
    set({
      order,
      items,
      sentToKitchen: false,
      premiumMode: order.qoPriceMode === "PREMIUM",
      selfServiceMode: order.qoPriceMode === "SELF_SERVICE"
    });
  },

  loadActiveOrders: async () => {
    const res = await getTodayActiveOrders();
    const activeOrders = res.data ?? [];

    set({ activeOrders });

    const activeOrderIds = new Set(activeOrders.map((o: { id: any; }) => o.id));

    const { summaries } = useKitchenStore.getState();
    const cleaned: typeof summaries = {};

    for (const orderId of Object.keys(summaries)) {
      if (activeOrderIds.has(orderId)) {
        cleaned[orderId] = summaries[orderId];
      }
    }

    useKitchenStore.setState({ summaries: cleaned });
  },

  loadOrderWithBill: async (orderId: string) => {
    const res = await getOrderWithBill(orderId);

    const loadedOrder = res.data.order as Order;

    set({
      order: loadedOrder,
      items: res.data.items,
      sentToKitchen: false,
      premiumMode: loadedOrder.qoPriceMode === "PREMIUM",
      selfServiceMode: loadedOrder.qoPriceMode === "SELF_SERVICE"
    });

    useBillingStore.getState().loadBill(res.data.bill);
  },

  updateStatus: async (status) => {
    const { order } = get();
    if (!order) return;

    await updateOrderStatus(order.id, status);

    set({ order: { ...order, status } });

    if (["COMPLETED", "CANCELLED", "MERGED"].includes(status)) {
      const kitchenStore = require("./kitchen.store");
      kitchenStore.useKitchenStore.setState((state: { summaries: { [x: string]: any; }; }) => {
        const { [order.id]: _, ...rest } = state.summaries;
        return { summaries: rest };
      });
    }
  },
  
  reset: () =>
    set({
      order: null,
      items: [],
      sentToKitchen: false,
      premiumMode: false,
      selfServiceMode: false
    }),

  showOrderDialog: false,
  openOrderDialog: () => set({ showOrderDialog: true }),
  closeOrderDialog: () => set({ showOrderDialog: false }),
}));