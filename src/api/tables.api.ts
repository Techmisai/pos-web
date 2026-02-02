import { api } from "./http";
import { Table } from "@/domain/table";

export const getTables = () =>
  api.get<Table[]>("/tables", { silent: true });

export const getAllTables = () =>
  api.get<Table[]>("/tables/all");

export const createTable = (
  name: string,
  capacity?: number
) =>
  api.post<Table>("/tables", {
    name,
    capacity,
  });

export const updateTable = (
  tableId: string,
  data: {
    name?: string;
    capacity?: number;
  }
) =>
  api.patch<Table>(`/tables/${tableId}`, data);

export const updateTableStatus = (
  tableId: string,
  status: "FREE" | "OCCUPIED" | "BILLING" | "MAINTENANCE"
) =>
  api.patch<Table>(`/tables/${tableId}/status`, { status });

export const setTableActive = (
  tableId: string,
  isActive: boolean
) =>
  api.patch<Table>(`/tables/${tableId}/enable`, {
    isActive,
  });

export const disableTable = (tableId: string) =>
  api.delete(`/tables/${tableId}`);