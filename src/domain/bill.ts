import { BillAddon } from "./addonType";

export interface Bill {
  id: string;
  orderId: string;
  billNo: string;
  total: number;
  subtotal: number;
  parcelCharge: number;
  serviceCharge: number;
  gstRate: number;
  gstAmount: number;
  addons: BillAddon[];
  createdAt: string;
}