import React from "react";
import { useAuthStore } from "@/store/auth.store";
import { LogOut, User } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";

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
      {/* ───── LEFT ───── */}
      <div
        style={{
          fontWeight: 600,
          fontSize: 14,
          opacity: 0.85,
        }}
      >
        {/* Optional page title */}
      </div>

      {/* ───── RIGHT ───── */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          fontSize: 12,
        }}
      >
        <ThemeToggle />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            opacity: 0.85,
          }}
        >
          <User size={14} />
          <span>
            {user?.name ?? "User"} · {user?.role ?? "Staff"}
          </span>
        </div>

        <span style={{ opacity: 0.3 }}>|</span>

        <button
          onClick={logout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 6,
            background: "transparent",
            border: "none",
            color: "var(--accent-danger)",
            cursor: "pointer",
            fontSize: 12,
          }}
        >
          <LogOut size={14} />
          Logout
        </button>
      </div>
    </div>
  );
}