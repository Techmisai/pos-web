export type TableStatus =
  | "FREE"
  | "OCCUPIED"
  | "BILLING"
  | "MAINTENANCE";

export interface Table {
  id: string;
  name: string;
  capacity?: number;
  isActive: boolean;
  status: TableStatus;
}