export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  qty: number;
  price: number;
  notes?: string;
}