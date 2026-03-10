export interface MenuItem {
  id: string;
  serialNo: number;
  name: string;
  price: number;
  parcelPrice: number | null;
  premiumPrice: number | null;
  selfServicePrice: number | null;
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