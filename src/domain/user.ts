export type User = {
  id: string;
  name: string;
  role: string;
  sequence?: number;
  isActive: boolean;
  password?: string;
};