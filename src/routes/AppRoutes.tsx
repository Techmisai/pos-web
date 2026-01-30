import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import OrderPage from "@/pages/Orders/OrderPage";
import TableManagementPage from "@/pages/Tables/TableManagementPage";
import MenuManagementPage from "@/pages/Menus/MenuManagementPage";
import SessionManagementPage from "@/pages/Sessions/SessionManagementPage";
import KitchenPage from "@/pages/Kitchen/KitchenPage";
import ReportsPage from "@/pages/Reports/ReportsPage";
import DashboardPage from "@/pages/Dashboard/DashboardPage";
import SettingsPage from "@/pages/Settings/SettingsPage";
import { DeliveryOrderPage } from "@/pages/Orders/DeliveryOrderPanel";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/orders" element={<OrderPage />} />
      <Route path="/delivery/:orderId" element={<DeliveryOrderPage />} />
      <Route path="/tables" element={<TableManagementPage />} />
      <Route path="/menus" element={<MenuManagementPage />} />
      <Route path="/sessions" element={<SessionManagementPage />} />
      <Route path="/kitchen" element={<KitchenPage />} />
      <Route path="/reports" element={<ReportsPage />} />
      <Route path="/settings" element={<SettingsPage />} />
    </Routes>
  );
}