import React from "react";
import { Routes, Route } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";

import { AppLayout } from "@/pages/common/AppLayout";
import { Sidebar } from "@/pages/common/Sidebar";
import { TopHeader } from "@/pages/common/TopHeader";

import LoginPage from "@/pages/Login/Login";
import DashboardPage from "@/pages/Dashboard/DashboardPage";
import OrderPage from "@/pages/Orders/OrderPage";
import TableManagementPage from "@/pages/Tables/TableManagementPage";
import MenuManagementPage from "@/pages/Menus/MenuManagementPage";
import SessionManagementPage from "@/pages/Sessions/SessionManagementPage";
import KitchenPage from "@/pages/Kitchen/KitchenPage";
import ReportsPage from "@/pages/Reports/ReportsPage";
import SettingsPage from "@/pages/Settings/SettingsPage";
import { DeliveryOrderPage } from "@/pages/Orders/DeliveryOrderPanel";
import UserManagementPage from "@/pages/Users/UserManagementPage";
import RefundsPage from "@/pages/Refund/RefundsPage";
import AddonsPage from "@/pages/Addons/AddonsPage";

export function AppRoutes() {
  const user = useAuthStore((s) => s.user);

  if (!user) {
    return <LoginPage />;
  }

  return (
    <AppLayout sidebar={<Sidebar />} header={<TopHeader />}>
      <Routes>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/orders" element={<OrderPage />} />
        <Route path="/delivery/:orderId" element={<DeliveryOrderPage />} />
        <Route path="/refunds" element={<RefundsPage />} />
        <Route path="/tables" element={<TableManagementPage />} />
        <Route path="/menus" element={<MenuManagementPage />} />
        <Route path="/sessions" element={<SessionManagementPage />} />
        <Route path="/addons" element={<AddonsPage />} />
        <Route path="/kitchen" element={<KitchenPage />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/users" element={<UserManagementPage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Routes>
    </AppLayout>
  );
}