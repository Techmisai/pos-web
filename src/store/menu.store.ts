import { create } from "zustand";
import { MenuItem } from "@/domain";
import {
  getMenuItems,
  getAllMenuItems,
  createMenuItem,
  updateMenuItem,
  toggleMenuItem,
  deleteMenuItem,
} from "@/api/menu.api";

interface MenuState {
  items: MenuItem[];     // active + enabled (order screen)
  allItems: MenuItem[];  // admin screen
  loading: boolean;

  loadMenus: () => Promise<void>;
  loadAllMenus: () => Promise<void>;
  create: (name: string, price: number, session: string) => Promise<void>;
  update: (id: string, data: Partial<MenuItem>) => Promise<void>;
  toggle: (id: string, isEnabled: boolean) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useMenuStore = create<MenuState>((set) => ({
  items: [],
  allItems: [],
  loading: false,

  /* ---------- LOADERS ---------- */

  loadMenus: async () => {
    set({ loading: true });
    try {
      const res = await getMenuItems();
      set({ items: Array.isArray(res.data) ? res.data : [] });
    } finally {
      set({ loading: false });
    }
  },

  loadAllMenus: async () => {
    set({ loading: true });
    try {
      const res = await getAllMenuItems();
      set({ allItems: Array.isArray(res.data) ? res.data : [] });
    } finally {
      set({ loading: false });
    }
  },

  /* ---------- MUTATIONS ---------- */

  create: async (name, price, session) => {
    const res = await createMenuItem(name, price, session);
    const item = res.data;

    set((state) => ({
      allItems: [...state.allItems, item],
      items:
        item.isActive && item.isEnabled
          ? [...state.items, item]
          : state.items,
    }));
  },

  update: async (id, data) => {
    const res = await updateMenuItem(id, data);
    const updated = res.data;

    set((state) => ({
      allItems: state.allItems.map((i) =>
        i.id === id ? updated : i
      ),
      items: state.items.map((i) =>
        i.id === id ? updated : i
      ),
    }));
  },

  toggle: async (id, isEnabled) => {
    await toggleMenuItem(id, isEnabled);

    set((state) => ({
      allItems: state.allItems.map((i) =>
        i.id === id ? { ...i, isEnabled } : i
      ),
      items: isEnabled
        ? [...state.items, state.allItems.find(i => i.id === id)!]
        : state.items.filter((i) => i.id !== id),
    }));
  },

  remove: async (id) => {
    await deleteMenuItem(id);

    set((state) => ({
      allItems: state.allItems.map((i) =>
        i.id === id
          ? { ...i, isActive: false, isEnabled: false }
          : i
      ),
      items: state.items.filter((i) => i.id !== id),
    }));
  },
}));