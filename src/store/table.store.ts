import { create } from "zustand";
import { Table, TableStatus } from "@/domain/table";
import { getTables, updateTableStatus } from "@/api";

interface TableState {
  tables: Table[];
  selectedTable: Table | null;
  loadTables: () => Promise<void>;
  selectTable: (t: Table) => void;
  setStatus: (tableId: string, status: TableStatus) => Promise<void>;
  reset: () => void;
}

export const useTableStore = create<TableState>((set) => ({
  tables: [],
  selectedTable: null,

  loadTables: async () => {
    try {
      const res = await getTables();
      set({ tables: Array.isArray(res.data) ? res.data : [] });
    }
    catch {
      set({ tables: [] });
    }
  },

  setStatus: async (tableId: string, status: TableStatus) => {
    await updateTableStatus(tableId, status);

    set((state) => ({
      tables: state.tables.map((t) =>
        t.id === tableId ? { ...t, status } : t
      ),
    }));
  },

  selectTable: (t) => set({ selectedTable: t }),
  reset: () => set({ selectedTable: null }),
}));