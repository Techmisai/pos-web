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