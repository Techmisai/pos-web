import { getSetting } from "@/api/settings.api";
import { GstSetting } from "@/domain";
import { create } from "zustand";

interface SettingsState {
  gst: GstSetting;
  qoType: number;
  parcelPriceInclusive: boolean;
  premiumPriceInclusive: boolean;
  selfServicePriceInclusive: boolean;

  loadGst: () => Promise<void>;
  loadQoType: () => Promise<void>;
  loadParcelPriceInclusive: () => Promise<void>;
  loadPremiumPriceInclusive: () => Promise<void>;
  loadSelfServicePriceInclusive: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  gst: {
    enabled: false,
    rate: 0,
  },

  qoType: 0,
  parcelPriceInclusive: true,
  premiumPriceInclusive: true,
  selfServicePriceInclusive: true,

  loadGst: async () => {
    const gst = await getSetting<GstSetting>("gst");
    set({ gst });
  },

  loadQoType: async () => {
    const value = await getSetting<number>("qoType");
    set({ qoType: value ?? 0 });
  },

  loadParcelPriceInclusive: async () => {
    const value = await getSetting<boolean>("parcelPriceInclusive");
    set({ parcelPriceInclusive: value ?? true });
  },

  loadPremiumPriceInclusive: async () => {
    const value = await getSetting<boolean>("premiumPriceInclusive");
    set({ premiumPriceInclusive: value ?? true });
  },

  loadSelfServicePriceInclusive: async () => {
    const value = await getSetting<boolean>("selfServicePriceInclusive");
    set({ selfServicePriceInclusive: value ?? true });
  },
}));