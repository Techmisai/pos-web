import { create } from "zustand";
import { Table, TableStatus } from "@/domain/table";
import {
  getTables,
  getAllTables,
  updateTableStatus,
  createTable as createTableApi,
  updateTable as updateTableApi,
  disableTable as disableTableApi,
  getTableCategories,
  createTableCategory,
  updateTableCategory,
  disableTableCategory,
  TableCategory,
} from "@/api/tables.api";

interface TableState {
  tables: Table[];
  allTables: Table[];
  categories: TableCategory[];

  selectedTable: Table | null;

  /* ───────── TABLE ───────── */
  loadTables: () => Promise<void>;
  loadAllTables: () => Promise<void>;

  createTable: (
    name: string,
    capacity?: number,
    isPremium?: boolean,
    categoryId?: string | null
  ) => Promise<void>;

  updateTable: (
    id: string,
    data: {
      name?: string;
      capacity?: number;
      isPremium?: boolean;
      categoryId?: string | null;
    }
  ) => Promise<void>;

  setStatus: (
    tableId: string,
    status: TableStatus
  ) => Promise<void>;

  disableTable: (tableId: string) => Promise<void>;

  /* ───────── CATEGORY ───────── */
  loadCategories: () => Promise<void>;

  createCategory: (name: string) => Promise<void>;

  updateCategory: (
    id: string,
    data: { name?: string; isActive?: boolean }
  ) => Promise<void>;

  disableCategory: (id: string) => Promise<void>;

  /* ───────── UI ───────── */
  selectTable: (t: Table) => void;
  reset: () => void;
}

export const useTableStore = create<TableState>((set) => ({

  /* ───────── STATE ───────── */

  tables: [],
  allTables: [],
  categories: [],
  selectedTable: null,

  /* ───────── TABLE LOADERS ───────── */

  loadTables: async () => {
    try {
      const res = await getTables();
      set({
        tables: Array.isArray(res.data) ? res.data : [],
      });
    } catch {
      set({ tables: [] });
    }
  },

  loadAllTables: async () => {
    try {
      const res = await getAllTables();
      set({
        allTables: Array.isArray(res.data)
          ? res.data
          : [],
      });
    } catch {
      set({ allTables: [] });
    }
  },

  /* ───────── TABLE MUTATIONS ───────── */

  createTable: async (
    name,
    capacity,
    isPremium,
    categoryId
  ) => {
    const res = await createTableApi(
      name,
      capacity,
      isPremium,
      categoryId
    );

    const table = res.data;

    set((state) => ({
      tables: table.isActive
        ? [...state.tables, table]
        : state.tables,
      allTables: [...state.allTables, table],
    }));
  },

  updateTable: async (id, data) => {
    const res = await updateTableApi(id, data);
    const updated = res.data;

    set((state) => ({
      tables: state.tables.map((t) =>
        t.id === id ? updated : t
      ),
      allTables: state.allTables.map((t) =>
        t.id === id ? updated : t
      ),
    }));
  },

  setStatus: async (tableId, status) => {
    await updateTableStatus(tableId, status);

    set((state) => ({
      tables: state.tables.map((t) =>
        t.id === tableId
          ? { ...t, status }
          : t
      ),
      allTables: state.allTables.map((t) =>
        t.id === tableId
          ? { ...t, status }
          : t
      ),
    }));
  },

  disableTable: async (tableId) => {
    await disableTableApi(tableId);

    set((state) => ({
      tables: state.tables.filter(
        (t) => t.id !== tableId
      ),
      allTables: state.allTables.map((t) =>
        t.id === tableId
          ? {
              ...t,
              isActive: false,
              status: "MAINTENANCE",
            }
          : t
      ),
    }));
  },

  /* ───────── CATEGORY LOADERS ───────── */

  loadCategories: async () => {
    try {
      const res = await getTableCategories();
      set({
        categories: Array.isArray(res.data)
          ? res.data
          : [],
      });
    } catch {
      set({ categories: [] });
    }
  },

  /* ───────── CATEGORY MUTATIONS ───────── */

  createCategory: async (name) => {
    const res = await createTableCategory(name);
    const category = res.data;

    set((state) => ({
      categories: [...state.categories, category],
    }));
  },

  updateCategory: async (id, data) => {
    const res = await updateTableCategory(id, data);
    const updated = res.data;

    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === id ? updated : c
      ),
    }));
  },

  disableCategory: async (id) => {
    await disableTableCategory(id);

    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === id
          ? { ...c, isActive: false }
          : c
      ),
    }));
  },

  /* ───────── UI HELPERS ───────── */

  selectTable: (t) =>
    set({ selectedTable: t }),

  reset: () =>
    set({ selectedTable: null }),

}));