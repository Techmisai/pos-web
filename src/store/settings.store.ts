import { getSetting } from "@/api/settings.api";
import { GstSetting } from "@/domain";
import { create } from "zustand";

interface SettingsState {
  gst: GstSetting;
  qoType: number;
  loadGst: () => Promise<void>;
  loadQoType: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  gst: {
    enabled: false,
    rate: 0,
  },

  qoType: 0,

  loadGst: async () => {
    const gst = await getSetting<GstSetting>("gst");
    set({ gst });
  },

  loadQoType: async () => {
    const value = await getSetting<number>("qoType");
    set({ qoType: value ?? 0 });
  },
}));