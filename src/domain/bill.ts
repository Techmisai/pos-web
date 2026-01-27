export interface Bill {
  id: string;
  orderId: string;
  billNo: string;
  total: number;
  subtotal: number;
  gstAmount: number;
  createdAt: string;
}