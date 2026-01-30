import { api } from "./http";

export type ExternalMenuMapRow = {
  menuItemId: string;
  platform: "SWIGGY" | "ZOMATO";
  externalItemId: string;
};

export const getExternalMenuMap = () =>
  api.get<ExternalMenuMapRow[]>("/external/menu-map");

export const saveExternalMenuMap = (
  menuItemId: string,
  platform: "SWIGGY" | "ZOMATO",
  externalItemIds: string[]
) =>
  api.post("/external/menu-map", {
    menuItemId,
    platform,
    externalItemIds,
  });