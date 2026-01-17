import { create } from "zustand";
import { generateBill, addPayment } from "@/api/billing.api";
import { Bill } from "@/domain";
import { cancelBillApi } from "@/api/billing.api";

interface BillingState {
  bill: Bill | null;
  loading: boolean;
  createBill: (orderId: string) => Promise<void>;
  pay: (amount: number, mode: "CASH" | "UPI" | "CARD") => Promise<boolean>;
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
    }
    catch (e) {
      console.warn("Bill generation failed", e);
      set({ bill: null });
    }
    finally {
      set({ loading: false });
    }
  },

  pay: async (amount, mode) => {
    const { bill } = get();
    if (!bill) return false;

    await addPayment(bill.id, amount, mode);
    return true;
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