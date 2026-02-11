import { create } from "zustand";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  Category,
} from "@/api/category.api";

interface CategoryState {
  categories: Category[];
  loading: boolean;

  loadCategories: () => Promise<void>;
  create: (name: string) => Promise<void>;
  update: (
    id: string,
    data: { name?: string; isActive?: boolean }
  ) => Promise<void>;
  remove: (id: string) => Promise<void>;
}

export const useCategoryStore = create<CategoryState>((set) => ({
  categories: [],
  loading: false,

  loadCategories: async () => {
    set({ loading: true });
    try {
      const res = await getCategories();
      set({ categories: res.data ?? [] });
    } finally {
      set({ loading: false });
    }
  },

  create: async (name) => {
    const res = await createCategory(name);

    set((state) => ({
      categories: [...state.categories, res.data].sort((a, b) =>
        a.name.localeCompare(b.name)
      ),
    }));
  },

  update: async (id, data) => {
    const res = await updateCategory(id, data);
    const updated = res.data;

    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === id ? updated : c
      ),
    }));
  },

  remove: async (id) => {
    await deleteCategory(id);

    set((state) => ({
      categories: state.categories.filter(
        (c) => c.id !== id
      ),
    }));
  },
}));