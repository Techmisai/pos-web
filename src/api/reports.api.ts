import { api } from "./http";

export const getOrdersReport = (params: any) =>
  api.get("/reports/orders", { params });

export const getOrderItemsReport = (params: any) =>
  api.get("/reports/order-items", { params });

export const getBillsReport = (params: any) =>
  api.get("/reports/bills", { params });

export const getPaymentsReport = (params: any) =>
  api.get("/reports/payments", { params });

export const getRefundsReport = (params: any) =>
  api.get("/reports/refunds", { params });

export const getEmployeeOrdersReport = (params: {
  year: number;
  month: number;
  role?: "WAITER" | "CASHIER";
  userId?: string;
}) =>
  api.get("/reports/employee-orders", { params });