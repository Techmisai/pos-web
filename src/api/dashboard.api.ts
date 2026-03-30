import { DashboardSummary, EmployeeSales, SalesGraphPoint, TopItem } from "@/domain/dashboard";
import { api } from "./http";

export const getDashboardSummary = () =>
  api.get<DashboardSummary>("/dashboard/summary");

export const closeDayApi = () =>
  api.post("/day-close");

export const getSalesGraph = () =>
  api.get<SalesGraphPoint[]>("/dashboard/sales-graph");

export const getTopItems = () =>
  api.get<TopItem[]>("/dashboard/top-items");

export const getEmployeeSales = () =>
  api.get<EmployeeSales[]>("/dashboard/employee-sales");