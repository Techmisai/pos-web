import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingCart,
  RotateCcw,
  Table,
  BookOpen,
  Clock,
  ChefHat,
  Users,
  BarChart3,
  Settings,
  Package
} from "lucide-react";

export function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const isActive = (path: string) =>
    location.pathname.startsWith(path);

  return (
    <>
      {/* ───── LOGO / TITLE ───── */}
      <div
        style={{
          padding: "14px 16px",
          fontWeight: 700,
          fontSize: 16,
          borderBottom: "1px solid var(--border-color)",
          letterSpacing: 0.5,
          color: "var(--text-primary)",
        }}
      >
        POS SYSTEM
      </div>

      <div style={{ padding: 6 }}>
        <SidebarBtn
          icon={<LayoutDashboard size={18} />}
          label="Dashboard"
          active={isActive("/dashboard")}
          onClick={() => navigate("/dashboard")}
        />
        <SidebarBtn
          icon={<ShoppingCart size={18} />}
          label="Orders"
          active={isActive("/orders") || isActive("/delivery")}
          onClick={() => navigate("/orders")}
        />
        <SidebarBtn
          icon={<RotateCcw size={18} />}
          label="Refunds"
          active={isActive("/refunds")}
          onClick={() => navigate("/refunds")}
        />
        <SidebarBtn
          icon={<Table size={18} />}
          label="Tables"
          active={isActive("/tables")}
          onClick={() => navigate("/tables")}
        />
        <SidebarBtn
          icon={<BookOpen size={18} />}
          label="Menus"
          active={isActive("/menus")}
          onClick={() => navigate("/menus")}
        />
        <SidebarBtn
          icon={<Clock size={18} />}
          label="Sessions"
          active={isActive("/sessions")}
          onClick={() => navigate("/sessions")}
        />
        <SidebarBtn
          icon={<Package size={18} />}
          label="Addons"
          active={isActive("/addons")}
          onClick={() => navigate("/addons")}
        />
        <SidebarBtn
          icon={<ChefHat size={18} />}
          label="Kitchen"
          active={isActive("/kitchen")}
          onClick={() => navigate("/kitchen")}
        />
        <SidebarBtn
          icon={<Users size={18} />}
          label="Users"
          active={isActive("/users")}
          onClick={() => navigate("/users")}
        />
        <SidebarBtn
          icon={<BarChart3 size={18} />}
          label="Reports"
          active={isActive("/reports")}
          onClick={() => navigate("/reports")}
        />
        <SidebarBtn
          icon={<Settings size={18} />}
          label="Settings"
          active={isActive("/settings")}
          onClick={() => navigate("/settings")}
        />
      </div>
    </>
  );
}

function SidebarBtn({
  icon,
  label,
  active,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "10px 12px",
        marginBottom: 4,
        width: "100%",
        background: active ? "#2e7d32" : "transparent",
        border: "none",
        borderRadius: 6,
        color: active ? "#fff" : "var(--sidebar-text)",
        cursor: "pointer",
        fontSize: 14,
        fontWeight: active ? 600 : 500,
        lineHeight: 1,
        transition: "background 0.15s ease",
      }}
      onMouseEnter={(e) => {
        if (!active) e.currentTarget.style.background = "var(--sidebar-hover)";
      }}
      onMouseLeave={(e) => {
        if (!active) e.currentTarget.style.background = "transparent";
      }}
    >
      {/* ───── ICON WRAPPER ───── */}
      <span
        style={{
          width: 20,
          height: 20,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          opacity: active ? 1 : 0.85,
        }}
      >
        {icon}
      </span>

      {/* ───── LABEL ───── */}
      <span
        style={{
          display: "flex",
          alignItems: "center",
          height: "100%",
        }}
      >
        {label}
      </span>
    </button>
  );
}