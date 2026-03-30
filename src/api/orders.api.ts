import { api } from "./http";
import { Bill, Order, OrderItem, OrderType, QOType } from "@/domain";

export const createOrder = (
  orderType: OrderType,
  tableNo?: string,
  qoType?: QOType
) =>
  api.post<Order>("/orders", { orderType, tableNo, qoType });

export const addItemToOrder = (
  orderId: string,
  menuItemId: string,
  qty: number,
  notes?: string,
  isPremium?: boolean,
  isSelfService?: boolean
) =>
  api.post<OrderItem>(
    `/orders/${orderId}/items`,
    { menuItemId, qty, notes, isPremium, isSelfService },
    { silent: true }
  );

export const addCustomItemToOrder = (
  orderId: string,
  name: string,
  price: number,
  qty: number
) =>
  api.post<OrderItem>(
    `/orders/${orderId}/custom-items`,
    { name, price, qty },
    { silent: true }
  );

export const updateOrderItemQty = (
  orderItemId: string,
  delta: 1 | -1
) =>
  api.patch(`/orders/items/${orderItemId}/qty`,
    { delta }, { silent: true });

export const getOrderWithBill = (orderId: string) =>
  api.get<{
    order: Order;
    items: OrderItem[];
    bill: Bill | null;
  }>(`/orders/${orderId}/with-bill`);

export const updateOrderStatus = (
  orderId: string,
  status: string
) =>
  api.patch(`/orders/${orderId}/status`, { status });

export const getActiveOrders = () =>
  api.get<Order[]>("/orders?active=true", { silent: true });

export const cancelOrderApi = (orderId: string, reason: string) =>
  api.post(`/orders/${orderId}/cancel`, { reason });

export const getOrderByTable = (tableNo: string) =>
  api.get(`/orders/by-table/${tableNo}`);

export const getTodayActiveOrders = () =>
  api.get("/orders/today", { silent: true });

export const completeDeliveryOrderApi = (orderId: string) =>
  api.patch(`/orders/${orderId}/delivery-complete`);

export const deleteOrderItem = (
  orderItemId: string
) =>
  api.delete(
    `/orders/items/${orderItemId}`,
    { silent: true }
  );

export const clearOrderItemsApi = (
  orderId: string
) =>
  api.delete(
    `/orders/${orderId}/items`,
    { silent: true }
  );

export const mergeOrdersApi = (
  sourceOrderId: string,
  targetOrderId: string
) =>
  api.post("/orders/merge", { sourceOrderId, targetOrderId });

export const setQoPriceModeApi = (
  orderId: string,
  qoPriceMode: "NORMAL" | "PARCEL" | "PREMIUM" | "SELF_SERVICE"
) =>
  api.patch(`/orders/${orderId}/qo-price-mode`, {
    qoPriceMode,
  }, { silent: true });

export const setOrderAssignmentsApi = (
  orderId: string,
  payload: {
    cashierId?: string;
    waiterId?: string;
  }
) =>
  api.patch(
    `/orders/${orderId}/assignments`,
    payload,
    { silent: true }
  );