import { create } from "zustand";
import { KitchenOrderSummary, KitchenTicket } from "@/domain/kitchen";
import {
  getKitchenOrders,
  updateKitchenItemStatus,
  completeKitchenTicket,
  getKitchenOrderSummary,
  completeAllKitchenTickets,
} from "@/api/kitchen.api";

interface KitchenState {
  tickets: KitchenTicket[];
  summaries: Record<string, KitchenOrderSummary>;
  loading: boolean;

  load: () => Promise<void>;
  startPolling: () => () => void;

  loadSummary: (orderId: string) => Promise<void>;
  loadSummariesForOrders: (orderIds: string[]) => Promise<void>;

  updateItemStatus: (
    itemId: string,
    status: KitchenTicket["items"][0]["status"]
  ) => Promise<void>;

  completeTicket: (ticketId: string) => Promise<void>;

  completeAllTickets: () => Promise<void>;

  markCapNotified: (orderId: string) => void;
}

export const useKitchenStore = create<KitchenState>((set, get) => ({
  tickets: [],
  summaries: {},
  loading: false,

  // ───────── LOAD KITCHEN TICKETS ─────────
  load: async () => {
    set({ loading: true });
    try {
      const res = await getKitchenOrders();
      set({ tickets: Array.isArray(res.data) ? res.data : [] });
    } finally {
      set({ loading: false });
    }
  },

  startPolling: () => {
    get().load();

    const id = setInterval(() => {
      get().load();
    }, 4000);

    return () => clearInterval(id);
  },

  // ───────── KITCHEN SUMMARY ─────────
  loadSummary: async (orderId) => {
    try {
      const res = await getKitchenOrderSummary(orderId);

      set((state) => ({
        summaries: {
          ...state.summaries,
          [orderId]: res.data,
        },
      }));
    } catch {
      // kitchen summary must never break UI
    }
  },

  loadSummariesForOrders: async (orderIds) => {
    await Promise.all(
      orderIds.map((id) => get().loadSummary(id))
    );
  },

  // ───────── ITEM STATUS ─────────
  updateItemStatus: async (itemId, status) => {
    await updateKitchenItemStatus(itemId, status);

    set((state) => ({
      tickets: state.tickets.map((t) => ({
        ...t,
        items: t.items.map((i) =>
          i.id === itemId ? { ...i, status } : i
        ),
      })),
    }));
  },
  
  // ───────── COMPLETE TICKET ─────────
  completeTicket: async (ticketId: string) => {
    await completeKitchenTicket(ticketId);

    set((state) => ({
      tickets: state.tickets.filter(
        (t) => t.id !== ticketId
      ),
    }));
  },

  completeAllTickets: async () => {
    await completeAllKitchenTickets();
    set({ tickets: [] });
  },

  markCapNotified(orderId: string) {
    set((state) => ({
      summaries: {
        ...state.summaries,
        [orderId]: {
          ...state.summaries[orderId],
          isCapNotified: true,
        },
      },
    }));
  }
}));