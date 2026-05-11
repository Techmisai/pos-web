import { create } from "zustand";
import { Order, OrderItem, OrderType } from "@/domain";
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
  addCustomItemToOrder,
  updateOrderMode,        // NEW
  updateOrderItemPrice,   // NEW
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
  
  // NEW: Current order mode (replaces premiumMode/selfServiceMode booleans)
  currentOrderMode: string;

  // @deprecated - use currentOrderMode instead
  premiumMode: boolean;
  // @deprecated - use currentOrderMode instead
  selfServiceMode: boolean;

  // ========== ORDER ACTIONS ==========
  createNewOrder: (type: OrderType, tableNo?: string, orderMode?: string, priceTypeId?: string, qoType?: string) => Promise<Order>;
  setOrderMode: (mode: string, priceTypeId?: string) => Promise<void>;
  mergeOrders: (sourceOrderId: string, targetOrderId: string) => Promise<void>;
  addItem: (menuItemId: string, qty: number, priceTypeId?: string) => Promise<void>;
  updateItemQty: (orderItemId: string, delta: 1 | -1) => Promise<void>;
  updateItemPrice: (orderItemId: string, price: number, reason?: string) => Promise<void>;
  removeItem: (orderItemId: string) => Promise<void>;
  clearOrderItems: () => Promise<void>;
  sendToKitchen: () => Promise<void>;
  cancelOrder: (reason: string) => Promise<void>;
  loadOrder: (order: Order, items: OrderItem[]) => Promise<void>;
  loadActiveOrders: () => Promise<void>;
  loadOrderWithBill: (orderId: string) => Promise<void>;
  updateStatus: (status: Order["status"]) => Promise<void>;
  openOrderDialog: () => void;
  closeOrderDialog: () => void;
  setAssignments: (payload: { cashierId?: string; waiterId?: string }) => Promise<void>;
  addCustomItem: (name: string, price: number, qty: number) => Promise<void>;
  
  // @deprecated - use setOrderMode instead
  cyclePriceMode: () => void;
  // @deprecated - use currentOrderMode instead
  togglePremiumMode: () => void;
  // @deprecated - use currentOrderMode instead
  toggleSelfServiceMode: () => void;
  setPremiumMode: (value: boolean) => void;
  setSelfServiceMode: (value: boolean) => void;
  
  reset: () => void;
}

export const useOrderStore = create<OrderState>((set, get) => ({
  order: null,
  items: [],
  activeOrders: [],
  sentToKitchen: false,
  premiumMode: false,
  selfServiceMode: false,
  showOrderDialog: false,
  
  // NEW: Default order mode
  currentOrderMode: "REGULAR",

  // ========== CREATE ORDER (UPDATED) ==========
  createNewOrder: async (type, tableNo?, orderMode?, priceTypeId?, qoType?) => {
    const res = await createOrder(type, tableNo, orderMode, priceTypeId, qoType);
    const newOrder = res.data;
    
    set({
      order: newOrder,
      items: [],
      sentToKitchen: false,
      // Sync mode from response
      currentOrderMode: newOrder.orderMode || "REGULAR",
      premiumMode: newOrder.orderMode === "PREMIUM",
      selfServiceMode: newOrder.orderMode === "SELF_SERVICE",
    });
    
    return res.data;
  },

  // ========== SET ORDER MODE (NEW - replaces cyclePriceMode) ==========
  setOrderMode: async (mode, priceTypeId?) => {
    const { order } = get();
    if (!order) return;

    await updateOrderMode(order.id, mode, priceTypeId);

    set({
      currentOrderMode: mode,
      premiumMode: mode === "PREMIUM",
      selfServiceMode: mode === "SELF_SERVICE",
      order: { 
        ...order, 
        orderMode: mode,
        priceTypeId: priceTypeId || order.priceTypeId,
      },
    });
  },

  // ========== MERGE ORDERS ==========
  mergeOrders: async (sourceOrderId, targetOrderId) => {
    await mergeOrdersApi(sourceOrderId, targetOrderId);

    const { activeOrders, order } = get();
    const updatedActive = activeOrders.filter((o) => o.id !== sourceOrderId);
    set({ activeOrders: updatedActive });

    if (order?.id === sourceOrderId) {
      await get().loadOrderWithBill(targetOrderId);
    }
  },

  // ========== ADD ITEM (UPDATED - uses order's mode automatically) ==========
  addItem: async (menuItemId, qty, priceTypeId?) => {
    const { order, items } = get();
    if (!order) return;

    if (order.orderType === "DELIVERY" && order.source !== "POS") {
      throw new Error("External delivery orders cannot be edited");
    }

    const isFirstItem = items.length === 0;

    // Price auto-calculated by backend based on order's orderMode
    // priceTypeId is optional for manual override
    const res = await addItemToOrder(
      order.id,
      menuItemId,
      qty,
      undefined,
      priceTypeId
    );
    const backendItem = res.data;

    set((state) => {
      const existing = state.items.find((i) => i.id === backendItem.id);

      if (existing) {
        return {
          items: state.items.map((i) =>
            i.id === backendItem.id ? { ...i, qty: backendItem.qty } : i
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
      const { selectedTable, setStatus } = useTableStore.getState();
      if (selectedTable) {
        await setStatus(selectedTable.id, "OCCUPIED");
      }
    }
  },

  // ========== ADD CUSTOM ITEM ==========
  addCustomItem: async (name, price, qty) => {
    const { order, items } = get();
    if (!order) return;

    if (order.orderType === "DELIVERY" && order.source !== "POS") {
      throw new Error("External delivery orders cannot be edited");
    }

    const isFirstItem = items.length === 0;

    const res = await addCustomItemToOrder(order.id, name, price, qty);
    const backendItem = res.data;

    set((state) => {
      const existing = state.items.find((i) => i.id === backendItem.id);

      if (existing) {
        return {
          items: state.items.map((i) =>
            i.id === backendItem.id ? { ...i, qty: backendItem.qty } : i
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
      const { selectedTable, setStatus } = useTableStore.getState();
      if (selectedTable) {
        await setStatus(selectedTable.id, "OCCUPIED");
      }
    }
  },

  // ========== UPDATE ITEM QUANTITY ==========
  updateItemQty: async (orderItemId, delta) => {
    const { order } = get();
    if (!order) return;

    if (order.orderType === "DELIVERY" && order.source !== "POS") {
      throw new Error("External delivery orders cannot be edited");
    }

    await updateOrderItemQty(orderItemId, delta);

    set((state) => {
      const existing = state.items.find((i) => i.id === orderItemId);
      if (!existing) return state;

      const newQty = existing.qty + delta;

      if (newQty <= 0) {
        return {
          items: state.items.filter((i) => i.id !== orderItemId),
          sentToKitchen: false,
        };
      }

      return {
        items: state.items.map((i) =>
          i.id === orderItemId ? { ...i, qty: newQty } : i
        ),
        sentToKitchen: false,
      };
    });
  },

  // ========== UPDATE ITEM PRICE (NEW - manager override) ==========
  updateItemPrice: async (orderItemId, price, reason?) => {
    const { order } = get();
    if (!order) return;

    const res = await updateOrderItemPrice(orderItemId, price, reason);
    const updatedItem = res.data;

    set((state) => ({
      items: state.items.map((i) =>
        i.id === orderItemId ? { ...i, price: updatedItem.price, priceSource: updatedItem.priceSource } : i
      ),
    }));
  },

  // ========== REMOVE ITEM ==========
  removeItem: async (orderItemId) => {
    const { order } = get();
    if (!order) return;

    if (order.orderType === "DELIVERY" && order.source !== "POS") {
      throw new Error("External delivery orders cannot be edited");
    }

    await deleteOrderItem(orderItemId);

    set((state) => ({
      items: state.items.filter((i) => i.id !== orderItemId),
      sentToKitchen: false,
    }));
  },

  // ========== CLEAR ALL ITEMS ==========
  clearOrderItems: async () => {
    const { order } = get();
    if (!order) return;

    await clearOrderItemsApi(order.id);

    set({
      items: [],
      sentToKitchen: false,
    });
  },

  // ========== SEND TO KITCHEN ==========
  sendToKitchen: async () => {
    const { order, sentToKitchen, items } = get();
    if (!order || sentToKitchen || items.length === 0) return;
    await sendToKitchenApi(order.id);
    set({ sentToKitchen: true });
  },

  // ========== CANCEL ORDER ==========
  cancelOrder: async (reason) => {
    const { order } = get();
    if (!order) return;

    await cancelOrderApi(order.id, reason);
    set({
      order: null,
      items: [],
      sentToKitchen: false,
      premiumMode: false,
      selfServiceMode: false,
      currentOrderMode: "REGULAR",
    });
  },

  // ========== LOAD ORDER ==========
  loadOrder: async (order, items) => {
    set({
      order,
      items,
      sentToKitchen: false,
      currentOrderMode: order.orderMode || "REGULAR",
      premiumMode: order.qoPriceMode === "PREMIUM" || order.orderMode === "PREMIUM",
      selfServiceMode: order.qoPriceMode === "SELF_SERVICE" || order.orderMode === "SELF_SERVICE",
    });
  },

  // ========== LOAD ACTIVE ORDERS ==========
  loadActiveOrders: async () => {
    const res = await getTodayActiveOrders();
    const activeOrders = res.data ?? [];

    set({ activeOrders });

    const activeOrderIds = new Set(activeOrders.map((o: { id: any }) => o.id));
    const { summaries } = useKitchenStore.getState();
    const cleaned: typeof summaries = {};

    for (const orderId of Object.keys(summaries)) {
      if (activeOrderIds.has(orderId)) {
        cleaned[orderId] = summaries[orderId];
      }
    }

    useKitchenStore.setState({ summaries: cleaned });
  },

  // ========== LOAD ORDER WITH BILL ==========
  loadOrderWithBill: async (orderId: string) => {
    const res = await getOrderWithBill(orderId);
    const loadedOrder = res.data.order as Order;

    set({
      order: loadedOrder,
      items: res.data.items,
      sentToKitchen: false,
      currentOrderMode: loadedOrder.orderMode || "REGULAR",
      premiumMode: loadedOrder.qoPriceMode === "PREMIUM" || loadedOrder.orderMode === "PREMIUM",
      selfServiceMode: loadedOrder.qoPriceMode === "SELF_SERVICE" || loadedOrder.orderMode === "SELF_SERVICE",
    });

    useBillingStore.getState().loadBill(res.data.bill);
  },

  // ========== UPDATE STATUS ==========
  updateStatus: async (status) => {
    const { order } = get();
    if (!order) return;

    await updateOrderStatus(order.id, status);

    set({ order: { ...order, status } });

    if (["COMPLETED", "CANCELLED", "MERGED"].includes(status)) {
      useKitchenStore.setState((state: { summaries: { [x: string]: any } }) => {
        const { [order.id]: _, ...rest } = state.summaries;
        return { summaries: rest };
      });
    }
  },

  // ========== ASSIGN EMPLOYEES ==========
  setAssignments: async ({ cashierId, waiterId }) => {
    const { order } = get();
    if (!order) return;

    await setOrderAssignmentsApi(order.id, { cashierId, waiterId });
  },

  // ========== DIALOG ==========
  openOrderDialog: () => set({ showOrderDialog: true }),
  closeOrderDialog: () => set({ showOrderDialog: false }),

  // ========== @deprecated - LEGACY METHODS (still work) ==========
  cyclePriceMode: async () => {
    const { order } = get();
    if (!order) return;

    const modes = ["REGULAR", "SELF_SERVICE", "PREMIUM"];
    const currentIndex = modes.indexOf(order.orderMode || "REGULAR");
    const nextMode = modes[(currentIndex + 1) % modes.length];

    await get().setOrderMode(nextMode);
  },

  togglePremiumMode: () => {
    const { order, currentOrderMode } = get();
    const { selectedTable } = useTableStore.getState();

    if (order?.orderType === "DINE_IN" && selectedTable?.isPremium) return;
    if (currentOrderMode === "PARCEL") return;

    const newMode = currentOrderMode === "PREMIUM" ? "REGULAR" : "PREMIUM";
    get().setOrderMode(newMode);
  },

  setPremiumMode: (value) => {
    if (value) {
      get().setOrderMode("PREMIUM");
    } else {
      get().setOrderMode("REGULAR");
    }
  },

  toggleSelfServiceMode: () => {
    const { currentOrderMode } = get();
    if (currentOrderMode === "PARCEL") return;

    const newMode = currentOrderMode === "SELF_SERVICE" ? "REGULAR" : "SELF_SERVICE";
    get().setOrderMode(newMode);
  },

  setSelfServiceMode: (value) => {
    if (value) {
      get().setOrderMode("SELF_SERVICE");
    } else {
      get().setOrderMode("REGULAR");
    }
  },

  // ========== RESET ==========
  reset: () =>
    set({
      order: null,
      items: [],
      sentToKitchen: false,
      premiumMode: false,
      selfServiceMode: false,
      currentOrderMode: "REGULAR",
    }),
}));