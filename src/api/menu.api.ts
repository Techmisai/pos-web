import { api } from "./http";
import { MenuItem, ItemCategory } from "@/domain";

export const getCategories = () =>
  api.get<ItemCategory[]>("/item-categories");

export const getMenuItems = () =>
  api.get<MenuItem[]>("/menu-items");

export const toggleMenuItem = (id: number) =>
  api.post(`/menu-items/${id}/toggle`);