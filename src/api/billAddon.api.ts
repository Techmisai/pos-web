import { api } from "./http";

export async function addBillAddon(billId: string, typeId: string) {
  const res = await api.post(`/bills/${billId}/addons`, { typeId }, { silent: true });
  return res.data;
}

export async function updateBillAddon(billId: string, typeId: string, delta: number) {
  const res = await api.patch(`/bills/${billId}/addons`, { typeId, delta }, { silent: true });
  return res.data;
}