import { OrderItem } from "./orderItem";

export type OrderType = "DINE_IN" | "PARCEL" | "DELIVERY";

export type OrderStatus =
  | "CREATED"
  | "SENT_TO_KITCHEN"
  | "PREPARING"
  | "READY"
  | "COMPLETED"
  | "CANCELLED";

export type OrderSource = "POS" | "SWIGGY" | "ZOMATO";

export interface Order {
  id: string;
  orderType: OrderType;
  status: OrderStatus;

  tableNo?: string;

  source: OrderSource;
  externalOrderId?: string;

  totalAmount: number;
  items?: OrderItem[];
  sequence?: number;
  createdAt: string;
}