export type Setting = {
  key: string;
  value: any;
};

export interface GstSetting {
  enabled: boolean;
  rate: number;
  rounding?: "NEAREST" | "UP" | "DOWN";
  priceIncludesTax?: boolean;
}

export const QO_TYPE_OPTIONS = [
  { label: "None", value: 0 },
  { label: "PARCEL", value: 1 },
  { label: "SELF SERVICE", value: 2 },
];