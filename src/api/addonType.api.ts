import { AddonType } from "@/domain/addonType";
import { api } from "./http";

export async function fetchAddonTypes(): Promise<AddonType[]> {
  const res = await api.get("/addon-types");
  return res.data;
}

export async function fetchAllAddonTypes(): Promise<AddonType[]> {
  const res = await api.get("/addon-types/all", { silent: true });
  return res.data;
}

export async function createAddonType(data: {
  name: string;
  amount: number;
}) {
  const res = await api.post("/addon-types", data);
  return res.data;
}

export async function updateAddonType(
  id: string,
  data: Partial<Pick<AddonType, "name" | "amount">>
) {
  const res = await api.patch(`/addon-types/${id}`, data, { silent: true });
  return res.data;
}

export async function setAddonAvailability(id: string, isActive: boolean) {
  const res = await api.patch(`/addon-types/${id}`, { isActive }, { silent: true });
  return res.data;
}

export async function deleteAddonType(id: string) {
  const res = await api.delete(`/addon-types/${id}`);
  return res.data;
}

export async function reorderAddonTypes(
  list: { id: string; sortOrder: number }[]
) {
  const res = await api.patch("/addon-types/reorder", list, { silent: true });
  return res.data;
}