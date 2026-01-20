import { api } from "./http";
import { Table } from "@/domain/table";

export const getTables = () =>
  api.get<Table[]>("/tables");

export const updateTableStatus = (
  tableId: string,
  status: "FREE" | "OCCUPIED" | "BILLING" | "MAINTENANCE"
) => api.patch(`/tables/${tableId}/status`, { status });