import { api } from "./http";
import { Bill, Order, OrderItem, OrderType } from "@/domain";

export const createOrder = (orderType: OrderType, tableNo?: string) =>
  api.post<Order>("/orders", { orderType, tableNo });

export const addItemToOrder = (
  orderId: string,
  menuItemId: string,
  qty: number,
  notes?: string
) =>
  api.post<OrderItem>(`/orders/${orderId}/items`, 
    { menuItemId, qty, notes }, { silent: true });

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