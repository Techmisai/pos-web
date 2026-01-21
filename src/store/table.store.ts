import { create } from "zustand";
import { Table, TableStatus } from "@/domain/table";
import {
  getTables,
  getAllTables,
  updateTableStatus,
  createTable as createTableApi,
  disableTable as disableTableApi,
} from "@/api/tables.api";

interface TableState {
  tables: Table[];
  allTables: Table[];
  selectedTable: Table | null;

  loadTables: () => Promise<void>;
  loadAllTables: () => Promise<void>;
  createTable: (name: string, capacity?: number) => Promise<void>;
  setStatus: (tableId: string, status: TableStatus) => Promise<void>;
  disableTable: (tableId: string) => Promise<void>;
  selectTable: (t: Table) => void;
  reset: () => void;
}

export const useTableStore = create<TableState>((set) => ({
  tables: [],
  allTables: [],
  selectedTable: null,

  /* ---------- LOADERS ---------- */

  loadTables: async () => {
    try {
      const res = await getTables();
      set({ tables: Array.isArray(res.data) ? res.data : [] });
    } catch {
      set({ tables: [] });
    }
  },

  loadAllTables: async () => {
    try {
      const res = await getAllTables();
      set({ allTables: Array.isArray(res.data) ? res.data : [] });
    } catch {
      set({ allTables: [] });
    }
  },

  /* ---------- MUTATIONS ---------- */

  createTable: async (name, capacity) => {
    const res = await createTableApi(name, capacity);
    const table = res.data;

    set((state) => ({
      tables: table.isActive
        ? [...state.tables, table]
        : state.tables,
      allTables: [...state.allTables, table],
    }));
  },

  setStatus: async (tableId, status) => {
    set((state) => {
      const table = state.allTables.find(t => t.id === tableId);

      if (!table) return state;
      if (!table.isActive) return state;

      if (
        status === "MAINTENANCE" &&
        table.status !== "FREE"
      ) {
        console.warn(
          `Cannot move table ${table.name} to MAINTENANCE unless FREE`
        );
        return state;
      }

      return state;
    });

    await updateTableStatus(tableId, status);

    set((state) => ({
      tables: state.tables.map((t) =>
        t.id === tableId ? { ...t, status } : t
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
      tables: state.tables.filter((t) => t.id !== tableId),
      allTables: state.allTables.map((t) =>
        t.id === tableId
          ? { ...t, isActive: false, status: "MAINTENANCE" }
          : t
      ),
    }));
  },

  /* ---------- UI HELPERS ---------- */

  selectTable: (t) => set({ selectedTable: t }),
  reset: () => set({ selectedTable: null }),
}));