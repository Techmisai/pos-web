export type TableStatus =
  | "FREE"
  | "OCCUPIED"
  | "CLEANING"
  | "MAINTENANCE";

export interface Table {
  id: string;
  name: string;
  capacity?: number;
  isActive: boolean;
  status: TableStatus;
}