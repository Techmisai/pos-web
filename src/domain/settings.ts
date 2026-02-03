export type Setting = {
  key: string;
  value: any;
};

export interface GstSetting {
  enabled: boolean;
  percentage: number;
  rounding?: "NEAREST" | "UP" | "DOWN";
  priceIncludesTax?: boolean;
}