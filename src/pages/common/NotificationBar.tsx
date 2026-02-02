import React, { useEffect } from "react";
import { useUIStore } from "@/store/ui.store";

export function NotificationBar() {
  const notifications = useUIStore((s) => s.notifications);
  const removeNotification = useUIStore((s) => s.removeNotification);

  return (
    <div
      style={{
        position: "fixed",
        top: 12,
        right: 12,
        zIndex: 10000,
        display: "flex",
        flexDirection: "column",
        gap: 8,
        pointerEvents: "none",
      }}
    >
      {notifications.map((n) => (
        <Toast
          key={n.id}
          type={n.type}
          message={n.message}
          onClose={() => removeNotification(n.id)}
        />
      ))}
    </div>
  );
}

function Toast({
  type,
  message,
  onClose,
}: {
  type: "success" | "error" | "info";
  message: string;
  onClose: () => void;
}) {
  useEffect(() => {
    const t = setTimeout(onClose, 3500);
    return () => clearTimeout(t);
  }, [onClose]);

  const bg =
    type === "success"
      ? "#1f7a3f"
      : type === "error"
      ? "#8b1e1e"
      : "#2c2c2c";

  return (
    <div
      style={{
        minWidth: 240,
        maxWidth: 360,
        padding: "10px 14px",
        borderRadius: 6,
        background: bg,
        color: "#fff",
        boxShadow: "0 6px 20px rgba(0,0,0,0.4)",
        pointerEvents: "auto",
        fontSize: 14,
      }}
    >
      {message}
    </div>
  );
}