import { create } from "zustand";
import { MenuItem } from "@/domain";
import { getMenuItems } from "@/api";

interface MenuState {
  items: MenuItem[];
  loading: boolean;
  loadMenu: () => Promise<void>;
}

export const useMenuStore = create<MenuState>((set) => ({
  items: [],
  categories: [],
  loading: false,

  loadMenu: async () => {
    set({ loading: true });

    try {
      const itemsRes = await getMenuItems();
      const items = Array.isArray(itemsRes.data)
        ? itemsRes.data
        : [];

      set({
        items,
      });
    }
    catch (err) {
      console.warn("Menu load failed", err);
      set({ items: [] });
    }
    finally {
      set({ loading: false });
    }
  },
}));