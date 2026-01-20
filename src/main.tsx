import React from "react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./styles/global.css";
import OrderPage from "@/pages/Orders/OrderPage";
import { AppLayout } from "@/pages/common/AppLayout";
import { Sidebar } from "@/pages/common/Sidebar";
import { TopHeader } from "@/pages/common/TopHeader";

console.log("POS Web booting...");
console.log("API BASE =", import.meta.env.VITE_API_BASE);

const root = createRoot(
  document.getElementById("root") as HTMLElement
);

root.render(
  <StrictMode>
    <AppLayout
      sidebar={<Sidebar />}
      header={<TopHeader />}
    >
      <OrderPage />
    </AppLayout>
  </StrictMode>
);