import { create } from "zustand";
import { refundOrderApi, getOrderRefundsApi } from "@/api/refund.api";
import { Refund } from "@/domain";

type RefundState = {
  refunds: Refund[];
  loading: boolean;

  loadRefunds: (orderId: string) => Promise<void>;
  refundOrder: (orderId: string, data: {
    billId?: string;
    amount: number;
    mode: "CASH" | "UPI" | "CARD" | "AGGREGATOR";
    reason: string;
  }) => Promise<void>;

  reset: () => void;
};

export const useRefundStore = create<RefundState>((set) => ({
  refunds: [],
  loading: false,

  async loadRefunds(orderId) {
    set({ loading: true, refunds: [] });
    try {
      const res = await getOrderRefundsApi(orderId);
      set({ refunds: res.data });
    } finally {
      set({ loading: false });
    }
  },

  async refundOrder(orderId, data) {
    await refundOrderApi(orderId, data);
    const res = await getOrderRefundsApi(orderId);
    set({ refunds: res.data });
  },

  reset() {
    set({ refunds: [], loading: false });
  },
}));