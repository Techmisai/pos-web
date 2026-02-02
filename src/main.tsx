import React from "react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "./routes/AppRoutes";
import { useAuthStore } from "./store";

const root = createRoot(
  document.getElementById("root") as HTMLElement
);

const stored = localStorage.getItem("auth_user");
if (stored) {
  useAuthStore.getState().setUser(JSON.parse(stored));
}

root.render(
  <StrictMode>
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </StrictMode>
);