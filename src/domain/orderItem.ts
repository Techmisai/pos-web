export interface OrderItem {
  id: number;
  orderId: number;
  menuItemId: number;
  name: string;
  qty: number;
  price: number;
  notes?: string;
}