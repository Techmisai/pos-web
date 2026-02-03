export type Refund = {
  id: string;
  orderId: string;
  billId?: string;
  amount: number;
  mode: "CASH" | "UPI" | "CARD" | "AGGREGATOR";
  reason: string;
  createdAt: string;
};