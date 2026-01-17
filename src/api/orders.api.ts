import { api } from "./http";
import { Order, OrderItem, OrderType } from "@/domain";

export const createOrder = (orderType: OrderType, tableNo?: string) =>
  api.post<Order>("/orders", { orderType, tableNo });

export const addItemToOrder = (
  orderId: number,
  menuItemId: number,
  qty: number,
  notes?: string
) =>
  api.post<OrderItem>(`/orders/${orderId}/items`, {
    menuItemId,
    qty,
    notes,
  });

export const updateOrderStatus = (orderId: number, status: string) =>
  api.post(`/orders/${orderId}/status`, { status });

export const getActiveOrders = () =>
  api.get<Order[]>("/orders?active=true");