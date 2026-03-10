export type PriceSource = "NORMAL" | "PARCEL" | "PREMIUM" | "SELF_SERVICE";

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  qty: number;
  price: number;
  isParcelOrigin: boolean;
  priceSource: PriceSource;

  menuItem?: {
    id: string;
    name: string;
    serialNo?: number;
    price: number;
    parcelPrice?: number | null;
    premiumPrice?: number | null;
    selfServicePrice?: number | null;
    isEnabled: boolean;
    isActive: boolean;
    session?: string;
    createdAt: string;
  };
}