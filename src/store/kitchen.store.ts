import { create } from "zustand";
import { KitchenOrderSummary, KitchenTicket } from "@/domain/kitchen";
import {
  getKitchenOrders,
  updateKitchenItemStatus,
  completeKitchenTicket,
  getKitchenOrderSummary,
  completeAllKitchenTickets,
  cancelKitchenTicket
} from "@/api/kitchen.api";

interface KitchenState {
  tickets: KitchenTicket[];
  summaries: Record<string, KitchenOrderSummary>;
  loading: boolean;

  load: () => Promise<void>;
  startPolling: () => () => void;

  loadSummary: (orderId: string, force?: boolean) => Promise<void>;
  loadSummariesForOrders: (
    orderIds: string[],
    force?: boolean
  ) => Promise<void>;

  updateItemStatus: (
    itemId: string,
    status: KitchenTicket["items"][0]["status"]
  ) => Promise<void>;

  completeTicket: (ticketId: string) => Promise<void>;
  completeAllTickets: () => Promise<void>;
  cancelTicket: (ticketId: string, reason: string) => Promise<void>;
  // markCapNotified: (orderId: string) => void;
}

export const useKitchenStore = create<KitchenState>((set, get) => ({
  tickets: [],
  summaries: {},
  loading: false,

  load: async () => {
    set({ loading: true });
    try {
      const res = await getKitchenOrders();
      set({ tickets: Array.isArray(res.data) ? res.data : [] });
    } finally {
      set({ loading: false });
    }
  },

  // startPolling: () => {
  //   get().load();
  //   const id = setInterval(() => get().load(), 4000);
  //   return () => clearInterval(id);
  // },

  startPolling: () => {
    const tick = async () => {
      await get().load();

      const orderStore = require("./order.store").useOrderStore.getState();
      const activeIds = orderStore.activeOrders.map((o: { id: any; }) => o.id);

      if (activeIds.length) {
        await get().loadSummariesForOrders(activeIds, true);
      }
    };

    tick();
    const id = setInterval(tick, 4000);

    return () => clearInterval(id);
  },

  loadSummary: async (orderId, force = false) => {
    if (!force && get().summaries[orderId]) return;

    const res = await getKitchenOrderSummary(orderId);

    set((state) => ({
      summaries: {
        ...state.summaries,
        [orderId]: res.data,
      },
    }));
  },

  loadSummariesForOrders: async (orderIds, force = false) => {
    await Promise.all(
      orderIds.map(id => get().loadSummary(id, force))
    );
  },

  updateItemStatus: async (itemId, status) => {
    await updateKitchenItemStatus(itemId, status);

    const ticket = get().tickets.find(t =>
      t.items.some(i => i.id === itemId)
    );

    set((state) => ({
      tickets: state.tickets.map((t) => ({
        ...t,
        items: t.items.map((i) =>
          i.id === itemId ? { ...i, status } : i
        ),
      })),
    }));

    if (ticket) {
      await get().loadSummary(ticket.orderId, true);
    }
  },

  completeTicket: async (ticketId) => {
    const ticket = get().tickets.find(t => t.id === ticketId);

    await completeKitchenTicket(ticketId);

    set((state) => ({
      tickets: state.tickets.filter(t => t.id !== ticketId),
    }));

    if (ticket) {
      await get().loadSummary(ticket.orderId, true);
    }
  },

  completeAllTickets: async () => {
    const tickets = get().tickets;

    await completeAllKitchenTickets();

    set({ tickets: [] });

    const orderIds = Array.from(new Set(tickets.map(t => t.orderId)));
    await get().loadSummariesForOrders(orderIds, true);
  },

  cancelTicket: async (ticketId, reason) => {
    const ticket = get().tickets.find(t => t.id === ticketId);

    await cancelKitchenTicket(ticketId, reason);

    set((state) => ({
      tickets: state.tickets.filter(t => t.id !== ticketId),
    }));

    if (ticket) {
      await get().loadSummary(ticket.orderId, true);
    }
  },
}));