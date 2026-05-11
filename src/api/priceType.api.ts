import { api } from "./http";
import { PriceType, MenuItemPrice } from "@/domain";

export const getPriceTypes = () =>
  api.get<PriceType[]>("/price-types");

export const getAllPriceTypes = () =>
  api.get<PriceType[]>("/price-types/all");

export const getPriceTypeById = (id: string) =>
  api.get<PriceType>(`/price-types/${id}`);

export const getPriceTypeByCode = (code: string) =>
  api.get<PriceType>(`/price-types/code/${code}`);

export const createPriceType = (data: {
  name: string;
  code: string;
  description?: string;
  multiplier?: number;
}) =>
  api.post<PriceType>("/price-types", data);

export const updatePriceType = (id: string, data: Partial<PriceType>) =>
  api.patch<PriceType>(`/price-types/${id}`, data);

export const deletePriceType = (id: string) =>
  api.delete(`/price-types/${id}`);

export const getMenuItemPrices = (menuItemId: string) =>
  api.get<MenuItemPrice[]>(`/price-types/menu-item/${menuItemId}`);

export const setMenuItemPrice = (
  menuItemId: string,
  priceTypeId: string,
  price: number
) =>
  api.post<MenuItemPrice>(`/price-types/menu-item/${menuItemId}`, {
    priceTypeId,
    price,
  });

export const bulkSetMenuItemPrices = (
  menuItemId: string,
  prices: { priceTypeId: string; price: number }[]
) =>
  api.put<MenuItemPrice[]>(`/price-types/menu-item/${menuItemId}/bulk`, {
    prices,
  });

export const removeMenuItemPrice = (menuItemId: string, priceTypeId: string) =>
  api.delete(`/price-types/menu-item/${menuItemId}/${priceTypeId}`);

export const seedDefaultPriceTypes = () =>
  api.post("/price-types/seed/defaults");