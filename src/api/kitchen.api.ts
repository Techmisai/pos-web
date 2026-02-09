import { KitchenItem, KitchenOrderSummary, KitchenTicket } from "@/domain/kitchen";
import { api } from "./http";

export const getKitchenOrders = () =>
  api.get<KitchenTicket[]>("/kitchen/orders", { silent: true });

export const updateKitchenItemStatus = (
  itemId: string,
  status: KitchenItem["status"]
) =>
  api.patch(`/kitchen/items/${itemId}/status`, { status }, { silent: true });

export const completeKitchenTicket = (ticketId: string) =>
  api.post(`/kitchen/ticket/${ticketId}/complete`, { silent: true });

export const sendToKitchenApi = (orderId: string) =>
  api.post(`/kitchen/send/${orderId}`);

export const getKitchenOrderSummary = (orderId: string) =>
  api.get<KitchenOrderSummary>(`/kitchen/order/${orderId}/summary`, { silent: true });

export const notifyCaptainApi = (orderId: string) =>
  api.post(`/kitchen/order/${orderId}/notify-captain`, { silent: true });

export const completeAllKitchenTickets = () =>
  api.post("/kitchen/complete-all");

export const cancelKitchenTicket = (
  ticketId: string,
  reason: string
) =>
  api.post(
    `/kitchen/ticket/${ticketId}/cancel`,
    { reason },
    { silent: true }
  );