import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import OrderPage from "@/pages/Orders/OrderPage";
import TableManagementPage from "@/pages/Tables/TableManagementPage";
import MenuManagementPage from "@/pages/Menus/MenuManagementPage";
import SessionManagementPage from "@/pages/Sessions/SessionManagementPage";
import KitchenPage from "@/pages/Kitchen/KitchenPage";

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/orders" />} />
      <Route path="/orders" element={<OrderPage />} />
      <Route path="/tables" element={<TableManagementPage />} />
      <Route path="/menus" element={<MenuManagementPage />} />
      <Route path="/sessions" element={<SessionManagementPage />} />
      <Route path="/kitchen" element={<KitchenPage />} />
      <Route path="/settings" element={<div>Settings Page</div>} />
    </Routes>
  );
}