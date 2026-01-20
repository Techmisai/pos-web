import React from "react";

export function Sidebar() {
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

      <button style={btnStyle}>Orders</button>
      <button style={btnStyle}>Billing</button>
      <button style={btnStyle}>Kitchen</button>
      <button style={btnStyle}>Reports</button>
      <button style={btnStyle}>Settings</button>
    </>
  );
}

const btnStyle: React.CSSProperties = {
  padding: "10px 12px",
  background: "transparent",
  border: "none",
  color: "#ddd",
  textAlign: "left",
  cursor: "pointer",
};