import { DashboardSummary } from "@/domain/dashboard";
import { api } from "./http";

export const getDashboardSummary = () =>
  api.get<DashboardSummary>("/dashboard/summary");

export const closeDayApi = () =>
  api.post("/day-close");