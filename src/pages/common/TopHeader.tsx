import React from "react";

export function TopHeader() {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        width: "100%",
      }}
    >
      <strong>Order Management</strong>

      <div style={{ fontSize: 12, opacity: 0.7 }}>
        Cashier
      </div>
    </div>
  );
}