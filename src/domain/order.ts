import { OrderItem } from "./orderItem";

export type OrderType = "DINE_IN" | "QO" | "DELIVERY";

export type QOType = "PARCEL" | "SELF_SERVICE";

export type OrderStatus =
  | "CREATED"
  | "SENT_TO_KITCHEN"
  | "PREPARING"
  | "BILLING"
  | "READY"
  | "MERGED"
  | "COMPLETED"
  | "CANCELLED";

export type OrderSource = "POS" | "SWIGGY" | "ZOMATO";

export interface Order {
  id: string;
  orderType: OrderType;
  qoType?: QOType;
  
  status: OrderStatus;
  tableNo?: string;

  source: OrderSource;
  externalOrderId?: string;

  totalAmount: number;
  items?: OrderItem[];
  sequence?: number;
  createdAt: string;

  mergedInto?: string | null;
}