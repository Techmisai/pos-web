import { Setting } from "@/domain/settings";
import { api } from "./http";

export const getAllSettings = () =>
  api.get<Setting[]>("/settings");

export const getSetting = async <T = any>(key: string): Promise<T> => {
  const res = await api.get<T>(`/settings/${key}`);
  return res.data;
};

export const updateSetting = (key: string, value: any) =>
  api.patch(`/settings/${key}`, { value });

export const getVersion = async (): Promise<string> => {
  const res = await api.get<{ version: string }>("/version");
  return res.data.version;
};