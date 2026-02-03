import { create } from "zustand";
import { generateBill, addPayment, cancelBillApi } from "@/api/billing.api";
import { Bill, GstSetting } from "@/domain";
import { getSetting } from "@/api/settings.api";

interface BillingState {
  bill: Bill | null;
  loading: boolean;
  createBill: (orderId: string) => Promise<Bill | null>;
  pay: (amount: number, mode: "CASH" | "UPI" | "CARD") => Promise<void>;
  cancelBill: (reason: string) => Promise<void>;
  loadBill: (bill: Bill | null) => void;
  reset: () => void;
}

export const useBillingStore = create<BillingState>((set, get) => ({
  bill: null,
  loading: false,

  createBill: async (orderId) => {
    set({ loading: true });
    try {
      const res = await generateBill(orderId);
      set({ bill: res.data });
      return res.data;
    } catch {
      return null;
    } finally {
      set({ loading: false });
    }
  },

  pay: async (amount, mode) => {
    const { bill } = get();
    if (!bill) return;

    await addPayment(bill.id, amount, mode);
  },

  cancelBill: async (reason) => {
    const { bill } = get();
    if (!bill) return;

    await cancelBillApi(bill.id, reason);
    set({ bill: null });
  },

  loadBill: (bill) => set({ bill }),
  reset: () => set({ bill: null }),
}));

interface SettingsState {
  gst: GstSetting;
  loadGst: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  gst: {
    enabled: false,
    percentage: 0,
  },

  loadGst: async () => {
    const res = await getSetting<GstSetting>("gst");
    set({ gst: res.data });
  },
}));