import { create } from "zustand";
import { MenuItem } from "@/domain";
import {
  getMenuItems,
  getAllMenuItems,
  createMenuItem,
  updateMenuItem,
  toggleMenuItem,
  deleteMenuItem,
  toggleSessionOverride,
} from "@/api/menu.api";

interface MenuState {
  items: MenuItem[];
  allItems: MenuItem[];
  loading: boolean;

  loadMenus: () => Promise<void>;
  loadAllMenus: () => Promise<void>;
  create: (name: string, price: number, session: string) => Promise<void>;
  update: (id: string, data: Partial<MenuItem>) => Promise<void>;
  toggle: (id: string, isEnabled: boolean) => Promise<void>;
  toggleSessionOverride: (id: string, sessionOverride: boolean) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useMenuStore = create<MenuState>((set, get) => ({
  items: [],
  allItems: [],
  loading: false,

  loadMenus: async () => {
    set({ loading: true });
    try {
      const res = await getMenuItems();
      set({ items: res.data ?? [] });
    } finally {
      set({ loading: false });
    }
  },

  loadAllMenus: async () => {
    set({ loading: true });
    try {
      const res = await getAllMenuItems();
      set({ allItems: res.data ?? [] });
    } finally {
      set({ loading: false });
    }
  },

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
        ? [
            ...state.items,
            state.allItems.find((i) => i.id === id)!,
          ]
        : state.items.filter((i) => i.id !== id),
    }));
  },

  toggleSessionOverride: async (id, sessionOverride) => {
    await toggleSessionOverride(id, sessionOverride);

    set((state) => ({
      allItems: state.allItems.map((i) =>
        i.id === id ? { ...i, sessionOverride } : i
      ),
    }));
    await get().loadMenus();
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