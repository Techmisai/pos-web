export type TableStatus =
  | "FREE"
  | "OCCUPIED"
  | "BILLING"
  | "MAINTENANCE";

export interface TableCategory {
  id: string;
  name: string;
  isActive: boolean;
}

export interface Table {
  id: string;
  name: string;
  capacity?: number;
  isPremium: boolean;
  categoryId?: string | null;
  category?: TableCategory;
  isActive: boolean;
  status: TableStatus;
}