import { create } from "zustand";
import { MenuItem, ItemCategory } from "@/domain";
import { getMenuItems, getCategories } from "@/api";

interface MenuState {
  items: MenuItem[];
  categories: ItemCategory[];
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
      const [itemsRes, catRes] = await Promise.all([
        getMenuItems(),
        getCategories(),
      ]);
      set({
        items: itemsRes.data,
        categories: catRes.data,
      });
    } finally {
      set({ loading: false });
    }
  },
}));