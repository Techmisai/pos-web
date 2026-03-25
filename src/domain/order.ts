import { OrderItem } from "./orderItem";

export type OrderType = "DINE_IN" | "QO" | "DELIVERY";

export type QOType = "PARCEL" | "REGULAR";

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

export type PriceSource =
  | "NORMAL"
  | "PARCEL"
  | "PREMIUM"
  | "SELF_SERVICE";

export interface Order {
  id: string;
  orderType: OrderType;
  qoType?: QOType;
  qoPriceMode?: PriceSource;
  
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