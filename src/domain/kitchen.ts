export interface KitchenItem {
  id: string;
  qty: number;
  status: "PENDING" | "PREPARING" | "DONE" | "CANCELLED";
  orderItem: {
    id: string;
    menuItem: {
      name: string;
    };
  };
}

export interface KitchenTicket {
  id: string;
  orderId: string;
  status: "OPEN" | "COMPLETED";
  order: {
    id: string;
    tableNo?: string;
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