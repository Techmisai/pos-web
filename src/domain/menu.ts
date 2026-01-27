export interface MenuItem {
  id: string;
  name: string;
  price: number;
  session: string;
  isEnabled: boolean;
  isActive: boolean;
  sessionOverride: boolean;
}