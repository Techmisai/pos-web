// Dynamic price source (supports custom price type codes)
export type PriceSource = 
  | "NORMAL" 
  | "PARCEL" 
  | "PREMIUM" 
  | "SELF_SERVICE" 
  | "CUSTOM" 
  | "OVERRIDE" 
  | "MANUAL" 
  | string;

export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  qty: number;
  price: number;
  isParcelOrigin: boolean;
  priceSource: PriceSource;
  
  // NEW: Track which price type was used
  priceTypeId?: string | null;

  menuItem?: {
    id: string;
    name: string;
    serialNo?: number;
    price: number;                    // Base/default price
    
    // @deprecated - use prices array instead
    parcelPrice?: number | null;
    // @deprecated - use prices array instead
    premiumPrice?: number | null;
    // @deprecated - use prices array instead
    selfServicePrice?: number | null;
    
    isEnabled: boolean;
    isActive: boolean;
    session?: string;
    createdAt: string;
    
    // NEW: Dynamic prices by price type
    prices?: MenuItemPrice[];
  };
}

// NEW: Menu item price mapping
export interface MenuItemPrice {
  id: string;
  menuItemId: string;
  priceTypeId: string;
  price: number;
  priceType?: {
    id: string;
    name: string;
    code: string;
    multiplier: number;
  };
}