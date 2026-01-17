export interface ItemCategory {
  id: number;
  name: string;
  isActive: boolean;
}

export interface MenuItem {
  id: number;
  name: string;
  price: number;
  categoryId: number;
  isAvailable: boolean;
}