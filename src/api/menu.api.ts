import { api } from "./http";
import { MenuItem } from "@/domain";

export const getMenuItems = () =>
  api.get<MenuItem[]>("/menu/items");

export const getAllMenuItems = () =>
  api.get<MenuItem[]>("/menu/items/all");

export const createMenuItem = (
  name: string,
  price: number,
  session: string,
  categoryId: string,
  parcelPrice: number | undefined,
  premiumPrice: number | undefined,
  selfServicePrice: number | undefined,
) =>
  api.post<MenuItem>("/menu/items", {
    name,
    price,
    session,
    parcelPrice,
    premiumPrice,
    selfServicePrice,
    categoryId,
  });

export const updateMenuItem = (
  id: string,
  data: {
    name?: string;
    price?: number;
    parcelPrice?: number;
    premiumPrice?: number;
    selfServicePrice?: number;
    session?: string;
    categoryId?: string;
  }
) =>
  api.patch<MenuItem>(`/menu/items/${id}`, data);

export const toggleMenuItem = (
  id: string,
  isEnabled: boolean
) =>
  api.patch<MenuItem>(
    `/menu/items/${id}/enable`,
    { isEnabled },
    { silent: true }
  );

export const toggleSessionOverride = (
  id: string,
  sessionOverride: boolean
) =>
  api.patch<MenuItem>(
    `/menu/items/${id}/sessionOverride`,
    { sessionOverride },
    { silent: true }
  );

export const deleteMenuItem = (id: string) =>
  api.delete(`/menu/items/${id}`);