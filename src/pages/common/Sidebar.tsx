import React from "react";
import { useNavigate, useLocation } from "react-router-dom";

export function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) =>
    location.pathname.startsWith(path);

  return (
    <>
      <div
        style={{
          padding: 12,
          fontWeight: 700,
          borderBottom: "1px solid #333",
        }}
      >
        POS
      </div>

      <SidebarBtn
        label="Dashboard"
        active={isActive("/dashboard")}
        onClick={() => navigate("/dashboard")}
      />
      <SidebarBtn
        label="Orders"
        active={
          isActive("/orders") ||
          isActive("/delivery")
        }
        onClick={() => navigate("/orders")}
      />
      <SidebarBtn
        label="Refunds"
        active={isActive("/refunds")}
        onClick={() => navigate("/refunds")}
      />
      <SidebarBtn
        label="Tables"
        active={isActive("/tables")}
        onClick={() => navigate("/tables")}
      />
      <SidebarBtn
        label="Menus"
        active={isActive("/menus")}
        onClick={() => navigate("/menus")}
      />
      <SidebarBtn
        label="Sessions"
        active={isActive("/sessions")}
        onClick={() => navigate("/sessions")}
      />
      <SidebarBtn
        label="Kitchen"
        active={isActive("/kitchen")}
        onClick={() => navigate("/kitchen")}
      />
      <SidebarBtn
        label="Reports"
        active={isActive("/reports")}
        onClick={() => navigate("/reports")}
      />
      <SidebarBtn
        label="Users"
        active={isActive("/users")}
        onClick={() => navigate("/users")}
      />
      <SidebarBtn
        label="Settings"
        active={isActive("/settings")}
        onClick={() => navigate("/settings")}
      />
    </>
  );
}

function SidebarBtn({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "10px 12px",
        background: active ? "#2e7d32" : "transparent",
        border: "none",
        color: active ? "#fff" : "#ddd",
        textAlign: "left",
        cursor: "pointer",
        width: "100%",
        fontWeight: active ? 600 : 400,
      }}
    >
      {label}
    </button>
  );
}