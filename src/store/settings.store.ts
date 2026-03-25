import { getSetting } from "@/api/settings.api";
import { GstSetting } from "@/domain";
import { create } from "zustand";

interface StandardParcelSetting {
  enabled: boolean;
  percent: number;
  minimum: number;
}

interface StandardServiceChargeSetting {
  enabled: boolean;
  percent: number;
  minimum: number;
}

interface SettingsState {
  gst: GstSetting;
  qoType: number;
  classicUi: boolean;
  parcelPriceInclusive: boolean;
  premiumPriceInclusive: boolean;
  selfServicePriceInclusive: boolean;
  standardParcel: StandardParcelSetting;
  standardServiceCharge: StandardServiceChargeSetting;

  loadGst: () => Promise<void>;
  loadQoType: () => Promise<void>;
  loadClassicUi: () => Promise<void>;
  loadParcelPriceInclusive: () => Promise<void>;
  loadPremiumPriceInclusive: () => Promise<void>;
  loadSelfServicePriceInclusive: () => Promise<void>;
  loadStandardParcel: () => Promise<void>;
  loadStandardServiceCharge: () => Promise<void>;
}

export const useSettingsStore = create<SettingsState>((set) => ({
  gst: {
    enabled: false,
    rate: 0,
  },

  standardParcel: {
    enabled: false,
    percent: 0,
    minimum: 0,
  },

  standardServiceCharge: {
    enabled: false,
    percent: 0,
    minimum: 0,
  },

  qoType: 0,
  classicUi: true,
  parcelPriceInclusive: true,
  premiumPriceInclusive: true,
  selfServicePriceInclusive: true,

  loadGst: async () => {
    const gst = await getSetting<GstSetting>("gst");

    if (gst) {
      set({
        gst: {
          enabled: gst.enabled ?? false,
          rate: gst.rate ?? 0,
        },
      });
    }
  },

  loadQoType: async () => {
    const value = await getSetting<number>("qoType");

    set({
      qoType: value ?? 0,
    });
  },

  loadClassicUi: async () => {
    const value = await getSetting<boolean>("classicUi");

    set({
      classicUi: value ?? true,
    });
  },

  loadParcelPriceInclusive: async () => {
    const value = await getSetting<boolean>("parcelPriceInclusive");

    set({
      parcelPriceInclusive: value ?? true,
    });
  },

  loadPremiumPriceInclusive: async () => {
    const value = await getSetting<boolean>("premiumPriceInclusive");

    set({
      premiumPriceInclusive: value ?? true,
    });
  },

  loadSelfServicePriceInclusive: async () => {
    const value = await getSetting<boolean>("selfServicePriceInclusive");

    set({
      selfServicePriceInclusive: value ?? true,
    });
  },

  loadStandardParcel: async () => {
    const parcel = await getSetting<StandardParcelSetting>("standardParcel");

    if (parcel) {
      set({
        standardParcel: {
          enabled: parcel.enabled ?? false,
          percent: parcel.percent ?? 0,
          minimum: parcel.minimum ?? 0,
        },
      });
    }
  },

  loadStandardServiceCharge: async () => {
    const service = await getSetting<StandardServiceChargeSetting>(
      "standardServiceCharge"
    );

    if (service) {
      set({
        standardServiceCharge: {
          enabled: service.enabled ?? false,
          percent: service.percent ?? 0,
          minimum: service.minimum ?? 0,
        },
      });
    }
  },
}));