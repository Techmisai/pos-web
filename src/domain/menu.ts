export interface MenuItem {
  id: string;
  serialNo: number;
  name: string;
  price: number;
  parcelPrice: number;
  session: string;
  isEnabled: boolean;
  isActive: boolean;
  sessionOverride: boolean;
  categoryId: string;
  category: {
    id: string;
    name: string;
  };
}