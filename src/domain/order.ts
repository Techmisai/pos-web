import { OrderItem } from "./orderItem";

export type OrderType = "DINE_IN" | "PARCEL" | "DELIVERY";

export type OrderStatus =
  | "CREATED"
  | "SENT_TO_KITCHEN"
  | "PREPARING"
  | "READY"
  | "COMPLETED"
  | "CANCELLED";

export interface Order {
  id: string;
  orderType: OrderType;
  status: OrderStatus;
  tableNo?: string;
  totalAmount: number;
  items?: OrderItem[];
  sequence?: number,
  createdAt: string;
}