export interface MenuItem {
  id: string;
  serialNo: number;
  name: string;
  price: number;
  session: string;
  isEnabled: boolean;
  isActive: boolean;
  sessionOverride: boolean;
}