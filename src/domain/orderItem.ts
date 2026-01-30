export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  name: string;
  qty: number;
  price: number;
  notes?: string;
  menuItem?: {
    id: string;
    name: string;
    price: number;
    isEnabled: boolean;
    isActive: boolean;
    session?: string;
    createdAt: string;
  };
}