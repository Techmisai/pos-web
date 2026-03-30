export type SalesSummary = {
  gross: number;
  refund: number;
  net: number;
  cash: number;
  upi: number;
  card: number;
};

export type DayClose = {
  date: string;
  totalSales: number;
  cashTotal: number;
  upiTotal: number;
  cardTotal: number;
  refundTotal: number;
};

export type AuditLog = {
  id: string;
  action: string;
  reason?: string;
  createdAt: string;
};

export type DashboardSummary = {
  sales: SalesSummary;
  lastDayClose: DayClose | null;
  audits: AuditLog[];
};

export type SalesGraphPoint = {
  time: string;
  sales: number;
};

export type TopItem = {
  name: string;
  qty: number;
};

export type EmployeeSales = {
  userId: string;
  name: string;
  sequence: number;
  role: "WAITER" | "CASHIER";
  totalOrders: number;
  totalSales: number;
};