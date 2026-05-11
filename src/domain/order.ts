import { OrderItem } from "./orderItem";

export type OrderType = "DINE_IN" | "QO" | "DELIVERY";

// @deprecated - kept for backward compatibility
export type QOType = "PARCEL" | "REGULAR";

// NEW: Order modes (replaces QOType concept)
export type OrderMode = 
  | "REGULAR" 
  | "PARCEL" 
  | "PREMIUM" 
  | "SELF_SERVICE" 
  | string;  // Supports custom modes

export type OrderStatus =
  | "CREATED"
  | "SENT_TO_KITCHEN"
  | "PREPARING"
  | "BILLING"
  | "READY"
  | "MERGED"
  | "COMPLETED"
  | "CANCELLED";

export type OrderSource = "POS" | "SWIGGY" | "ZOMATO";

export type PriceSource =
  | "NORMAL"
  | "PARCEL"
  | "PREMIUM"
  | "SELF_SERVICE"
  | "CUSTOM"
  | "OVERRIDE"
  | "MANUAL"
  | string;  // Supports custom price type codes

// NEW: Price type interface
export interface PriceType {
  id: string;
  name: string;
  code: string;
  description?: string;
  multiplier: number;
  isActive: boolean;
  isDeleted: boolean;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

// NEW: Menu item price mapping
export interface MenuItemPrice {
  id: string;
  menuItemId: string;
  priceTypeId: string;
  price: number;
  priceType: PriceType;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: string;
  orderType: OrderType;
  
  // @deprecated - use orderMode instead
  qoType?: QOType;
  
  // @deprecated - use orderMode instead
  qoPriceMode?: PriceSource;
  
  // NEW: Order mode (replaces qoType concept)
  orderMode?: string;
  
  // NEW: Specific price type ID
  priceTypeId?: string | null;
  priceType?: PriceType | null;
  
  status: OrderStatus;
  tableNo?: string;

  source: OrderSource;
  externalOrderId?: string;

  totalAmount: number;
  items?: OrderItem[];
  sequence?: number;
  createdAt: string;

  mergedInto?: string | null;
}