import { Refund } from "@/domain";
import { api } from "./http";

export type RefundOrderInput = {
  billId?: string;
  amount: number;
  mode: "CASH" | "UPI" | "CARD" | "AGGREGATOR";
  reason: string;
};

export const getRefundHistoryOrdersApi = (
  days = 30,
  page = 1,
  limit = 20
) =>
  api.get(
    `/refunds/history?days=${days}&page=${page}&limit=${limit}`,
    { silent: true }
  );

export const getOrderRefundsApi = (orderId: string) =>
  api.get<Refund[]>(`/orders/${orderId}/refunds`, { silent: true });

export const refundOrderApi = (
  orderId: string,
  data: RefundOrderInput
) =>
  api.post<Refund>(`/orders/${orderId}/refund`, data);