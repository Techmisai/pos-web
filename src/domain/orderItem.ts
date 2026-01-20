export interface OrderItem {
  id: string;
  orderId: string;
  menuItemId: string;
  name: string;
  qty: number;
  price: number;
  notes?: string;
}