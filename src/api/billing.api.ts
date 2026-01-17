import { api } from "./http";
import { Bill } from "@/domain";

export const generateBill = (orderId: string) =>
  api.post<Bill>(`/orders/${orderId}/bill`);

export const addPayment = (
  billId: string,
  amount: number,
  mode: "CASH" | "UPI" | "CARD"
) =>
  api.post(`/bills/${billId}/payments`, { amount, mode });

export const cancelBillApi = (billId: string, reason: string) =>
  api.post(`/bills/${billId}/cancel`, { reason });

export const getBillByOrder = (orderId: string) =>
  api.get(`/orders/${orderId}/bill`);