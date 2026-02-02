import React from "react";
import { useAuthStore } from "@/store/auth.store";

export function TopHeader() {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        width: "100%",
        height: "100%",
      }}
    >
      {/* ───── LEFT: TITLE ───── */}
      <div
        style={{
          fontWeight: 600,
          fontSize: 15,
        }}
      >
        {/* Order Management */}
      </div>

      {/* ───── RIGHT: USER INFO + ACTIONS ───── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          fontSize: 12,
          opacity: 0.85,
        }}
      >
        {/* User */}
        <span>
          {user?.name ?? "User"} · {user?.role ?? "Staff"}
        </span>

        {/* Divider */}
        <span style={{ opacity: 0.4 }}>|</span>

        {/* Logout */}
        <button
          onClick={logout}
          style={{
            background: "transparent",
            border: "none",
            color: "#ff6b6b",
            cursor: "pointer",
            fontSize: 12,
          }}
        >
          Logout
        </button>
      </div>
    </div>
  );
}