import { api } from "./http";
import { Bill, Order, OrderItem, OrderType } from "@/domain";

// ========== CREATE ORDER (UPDATED - orderMode replaces qoType) ==========
export const createOrder = (
  orderType: OrderType,
  tableNo?: string,
  orderMode?: string,        // NEW: "REGULAR", "PARCEL", "PREMIUM", "SELF_SERVICE"
  priceTypeId?: string,      // NEW: specific price type ID
  qoType?: string            // @deprecated - kept for backward compatibility
) =>
  api.post<Order>("/orders", { 
    orderType, 
    tableNo, 
    orderMode,     // NEW
    priceTypeId,   // NEW
    qoType         // Backward compat
  });

// ========== ADD ITEM TO ORDER (UPDATED - auto price via orderMode) ==========
export const addItemToOrder = (
  orderId: string,
  menuItemId: string,
  qty: number,
  notes?: string,
  priceTypeId?: string       // NEW: optional specific price type
) =>
  api.post<OrderItem>(
    `/orders/${orderId}/items`,
    { menuItemId, qty, notes, priceTypeId },
    { silent: true }
  );

// ========== PREVIEW PRICE (NEW) ==========
export const previewItemPrice = (
  orderId: string,
  menuItemId: string,
  priceTypeId?: string
) =>
  api.post<{
    menuItemId: string;
    menuItemName: string;
    defaultPrice: number;
    applicablePrice: number;
    priceSource: string;
    priceTypeId: string | null;
  }>(`/orders/${orderId}/items/preview`, { 
    menuItemId, 
    priceTypeId 
  });

// ========== ADD CUSTOM ITEM TO ORDER ==========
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

// ========== UPDATE ORDER ITEM QUANTITY ==========
export const updateOrderItemQty = (
  orderItemId: string,
  delta: 1 | -1
) =>
  api.patch(`/orders/items/${orderItemId}/qty`,
    { delta }, { silent: true });

// ========== UPDATE ORDER ITEM PRICE (NEW - manager override) ==========
export const updateOrderItemPrice = (
  orderItemId: string,
  price: number,
  reason?: string
) =>
  api.patch(`/orders/items/${orderItemId}/price`, 
    { price, reason }, 
    { silent: true }
  );

// ========== UPDATE ORDER MODE (NEW) ==========
export const updateOrderMode = (
  orderId: string,
  orderMode: string,
  priceTypeId?: string
) =>
  api.patch(`/orders/${orderId}/mode`, {
    orderMode,
    priceTypeId,
  });

// ========== GET ORDER WITH BILL ==========
export const getOrderWithBill = (orderId: string) =>
  api.get<{
    order: Order;
    items: OrderItem[];
    bill: Bill | null;
  }>(`/orders/${orderId}/with-bill`);

// ========== UPDATE ORDER STATUS ==========
export const updateOrderStatus = (
  orderId: string,
  status: string
) =>
  api.patch(`/orders/${orderId}/status`, { status });

// ========== GET ACTIVE ORDERS ==========
export const getActiveOrders = () =>
  api.get<Order[]>("/orders?active=true", { silent: true });

// ========== CANCEL ORDER ==========
export const cancelOrderApi = (orderId: string, reason: string) =>
  api.post(`/orders/${orderId}/cancel`, { reason });

// ========== GET ORDER BY TABLE ==========
export const getOrderByTable = (tableNo: string) =>
  api.get(`/orders/by-table/${tableNo}`);

// ========== GET TODAY'S ACTIVE ORDERS ==========
export const getTodayActiveOrders = () =>
  api.get("/orders/today", { silent: true });

// ========== COMPLETE DELIVERY ORDER ==========
export const completeDeliveryOrderApi = (orderId: string) =>
  api.patch(`/orders/${orderId}/delivery-complete`);

// ========== DELETE ORDER ITEM ==========
export const deleteOrderItem = (
  orderItemId: string
) =>
  api.delete(
    `/orders/items/${orderItemId}`,
    { silent: true }
  );

// ========== CLEAR ALL ORDER ITEMS ==========
export const clearOrderItemsApi = (
  orderId: string
) =>
  api.delete(
    `/orders/${orderId}/items`,
    { silent: true }
  );

// ========== MERGE ORDERS ==========
export const mergeOrdersApi = (
  sourceOrderId: string,
  targetOrderId: string
) =>
  api.post("/orders/merge", { sourceOrderId, targetOrderId });

// ========== SET QO PRICE MODE (@deprecated - use updateOrderMode) ==========
export const setQoPriceModeApi = (
  orderId: string,
  qoPriceMode: "NORMAL" | "PARCEL" | "PREMIUM" | "SELF_SERVICE"
) =>
  api.patch(`/orders/${orderId}/qo-price-mode`, {
    qoPriceMode,
  }, { silent: true });

// ========== SET ORDER ASSIGNMENTS ==========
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