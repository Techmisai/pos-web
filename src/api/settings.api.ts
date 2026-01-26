import { Setting } from "@/domain/settings";
import { api } from "./http";

export const getAllSettings = () =>
  api.get<Setting[]>("/settings");

export const getSetting = <T = any>(key: string) =>
  api.get<T>(`/settings/${key}`);

export const updateSetting = (key: string, value: any) =>
  api.patch(`/settings/${key}`, { value });