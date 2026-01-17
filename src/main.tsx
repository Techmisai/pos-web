import React from "react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import OrderPage from "@/pages/Orders/OrderPage";

console.log("POS Web booting...");
console.log("API BASE =", import.meta.env.VITE_API_BASE);

const root = createRoot(
  document.getElementById("root") as HTMLElement
);

root.render(
  <StrictMode>
    <OrderPage />
  </StrictMode>
);