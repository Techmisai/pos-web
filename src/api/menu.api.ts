import { api } from "./http";
import { MenuItem } from "@/domain";

export const getMenuItems = () =>
  api.get<MenuItem[]>("/menu/items");

export const toggleMenuItem = (id: number, isEnabled: boolean) =>
  api.patch(`/menu/items/${id}/enable`, { isEnabled });