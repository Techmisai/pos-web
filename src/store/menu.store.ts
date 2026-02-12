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

  create: (
    name: string,
    price: number,
    session: string,
    parcelPrice?: number,
    premiumPrice?: number,
    category?: string
  ) => Promise<void>;

  update: (id: string, data: Partial<MenuItem>) => Promise<void>;
  toggle: (id: string, isEnabled: boolean) => Promise<void>;
  toggleSessionOverride: (
    id: string,
    sessionOverride: boolean
  ) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useMenuStore = create<MenuState>((set, get) => ({
  items: [],
  allItems: [],
  loading: false,

  /* ================= LOAD ACTIVE ================= */
  loadMenus: async () => {
    set({ loading: true });
    try {
      const res = await getMenuItems();
      set({ items: res.data ?? [] });
    } finally {
      set({ loading: false });
    }
  },

  /* ================= LOAD ALL ================= */
  loadAllMenus: async () => {
    set({ loading: true });
    try {
      const res = await getAllMenuItems();
      set({ allItems: res.data ?? [] });
    } finally {
      set({ loading: false });
    }
  },

  /* ================= CREATE ================= */
  create: async (
    name,
    price,
    session,
    parcelPrice,
    premiumPrice,
    category
  ) => {
    const res = await createMenuItem(
      name,
      price,
      session,
      parcelPrice,
      premiumPrice,
      category
    );

    const item = res.data;

    set((state) => {
      const updatedAll = [...state.allItems, item].sort(
        (a, b) => a.serialNo - b.serialNo
      );

      return {
        allItems: updatedAll,
        items:
          item.isActive && item.isEnabled
            ? [...state.items, item]
            : state.items,
      };
    });
  },

  /* ================= UPDATE ================= */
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

  /* ================= TOGGLE ENABLE ================= */
  toggle: async (id, isEnabled) => {
    const res = await toggleMenuItem(id, isEnabled);
    const updated = res.data;

    set((state) => {
      const updatedAll = state.allItems.map((i) =>
        i.id === id ? updated : i
      );

      const updatedItems = isEnabled
        ? [...state.items.filter((i) => i.id !== id), updated]
        : state.items.filter((i) => i.id !== id);

      return {
        allItems: updatedAll,
        items: updatedItems,
      };
    });
  },

  /* ================= SESSION OVERRIDE ================= */
  toggleSessionOverride: async (id, sessionOverride) => {
    await toggleSessionOverride(id, sessionOverride);

    set((state) => ({
      allItems: state.allItems.map((i) =>
        i.id === id ? { ...i, sessionOverride } : i
      ),
    }));

    await get().loadMenus();
  },

  /* ================= REMOVE (SOFT DELETE) ================= */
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