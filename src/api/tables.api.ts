import { api } from "./http";
import { Table } from "@/domain/table";

/* ───────────────────────── TABLES ───────────────────────── */

export const getTables = () =>
  api.get<Table[]>("/tables", { silent: true });

export const getAllTables = () =>
  api.get<Table[]>("/tables/all");

export const createTable = (
  name: string,
  capacity?: number,
  isPremium?: boolean,
  categoryId?: string | null
) =>
  api.post<Table>("/tables", {
    name,
    capacity,
    isPremium,
    categoryId,
  });

export const updateTable = (
  tableId: string,
  data: {
    name?: string;
    capacity?: number;
    isPremium?: boolean;
    categoryId?: string | null;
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


/* ───────────────────── TABLE CATEGORIES ───────────────────── */

export interface TableCategory {
  id: string;
  name: string;
  isActive: boolean;
}

export const getTableCategories = () =>
  api.get<TableCategory[]>("/table-categories");

export const createTableCategory = (name: string) =>
  api.post<TableCategory>("/table-categories", { name });

export const updateTableCategory = (
  id: string,
  data: { name?: string; isActive?: boolean }
) =>
  api.patch<TableCategory>(`/table-categories/${id}`, data);

export const disableTableCategory = (id: string) =>
  api.delete(`/table-categories/${id}`);