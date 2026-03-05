import { OrderType, QOType } from "./order";

export interface KitchenItem {
  id: string;
  qty: number;
  status: "PENDING" | "PREPARING" | "DONE" | "CANCELLED";
  orderItem: {
    id: string;
    isParcelOrigin: boolean;
    menuItem: {
      name: string;
    };
  };
}

export interface KitchenTicket {
  id: string;
  orderId: string;
  status: "OPEN" | "COMPLETED" | "CANCELLED";
  order: {
    id: string;
    tableNo?: string;
    orderType: OrderType;
    qoType?: QOType;
  };
  items: KitchenItem[];
}

export type KitchenOrderSummary = {
  orderId: string;
  totalItems: number;
  doneItems: number;
  pendingItems: number;
  isReady: boolean;
  isCapNotified: boolean;
};