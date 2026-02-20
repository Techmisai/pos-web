import { create } from "zustand";
import {
  fetchAllAddonTypes,
  fetchAddonTypes,
  createAddonType,
  updateAddonType,
  deleteAddonType,
  setAddonAvailability,
} from "../api/addonType.api";
import { AddonType } from "@/domain/addonType";
import { useBillingStore } from "./billing.store";

type AddonState = {
  billingAddons: AddonType[];
  allAddons: AddonType[];
  loading: boolean;

  loadBillingAddons: () => Promise<void>;
  loadAllAddons: () => Promise<void>;

  reorderLocal: (list: AddonType[]) => void;

  addAddon: (name: string, amount: number) => Promise<void>;
  editAddon: (id: string, data: { name?: string; amount?: number; isGstApplicable?: boolean }) => Promise<void>;
  toggleAddon: (id: string, isActive: boolean) => Promise<void>;
  removeAddon: (id: string) => Promise<void>;
};

export const useAddonStore = create<AddonState>((set) => ({
  billingAddons: [],
  allAddons: [],
  loading: false,

  loadBillingAddons: async () => {
    set({ loading: true });
    try {
      const data = await fetchAddonTypes();
      set({ billingAddons: data });
      useBillingStore.getState().setAddonCache(data);
    } finally {
      set({ loading: false });
    }
  },

  loadAllAddons: async () => {
    set({ loading: true });
    try {
      const data = await fetchAllAddonTypes();
      set({ allAddons: data });
    } finally {
      set({ loading: false });
    }
  },

  reorderLocal: (list) => set({ allAddons: list }),

  addAddon: async (name, amount) => {
    await createAddonType({ name, amount });
    const list = await fetchAllAddonTypes();
    set({ allAddons: list });
  },

  editAddon: async (id, data) => {
    await updateAddonType(id, data);
    const list = await fetchAllAddonTypes();
    set({ allAddons: list });
  },

  toggleAddon: async (id, isActive) => {
    await setAddonAvailability(id, isActive);
    const list = await fetchAllAddonTypes();
    set({ allAddons: list });
  },

  removeAddon: async (id) => {
    await deleteAddonType(id);
    const list = await fetchAllAddonTypes();
    set({ allAddons: list });
  },
}));