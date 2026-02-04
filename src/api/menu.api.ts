import { api } from "./http";
import { MenuItem } from "@/domain";

export const getMenuItems = () =>
  api.get<MenuItem[]>("/menu/items");

export const getAllMenuItems = () =>
  api.get<MenuItem[]>("/menu/items/all");

export const createMenuItem = (
  name: string,
  price: number,
  session: string
) =>
  api.post<MenuItem>("/menu/items", {
    name,
    price,
    session,
  });

export const updateMenuItem = (
  id: string,
  data: {
    name?: string;
    price?: number;
    session?: string;
  }
) =>
  api.patch<MenuItem>(`/menu/items/${id}`, data);

export const toggleMenuItem = (
  id: string,
  isEnabled: boolean
) =>
  api.patch<MenuItem>(`/menu/items/${id}/enable`, {
    isEnabled }, { silent: true });

export const toggleSessionOverride = (
  id: string,
  sessionOverride: boolean
) =>
  api.patch<MenuItem>(`/menu/items/${id}/sessionOverride`, {
    sessionOverride,
  }, { silent: true });

export const deleteMenuItem = (id: string) =>
  api.delete(`/menu/items/${id}`);