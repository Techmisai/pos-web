import React from "react";

export function AppLayout({
  sidebar,
  header,
  children,
}: {
  sidebar: React.ReactNode;
  header: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        background: "#121212",
        color: "#fff",
        overflow: "hidden",
      }}
    >
      {/* ───── LEFT SIDEBAR ───── */}
      <aside
        style={{
          width: 220,
          background: "#1a1a1a",
          borderRight: "1px solid #333",
          display: "flex",
          flexDirection: "column",
          flexShrink: 0,
        }}
      >
        {sidebar}
      </aside>

      {/* ───── RIGHT CONTENT AREA ───── */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          minWidth: 0,
        }}
      >
        {/* ───── TOP HEADER ───── */}
        <header
          style={{
            position: "sticky",
            top: 0,
            zIndex: 100,
            height: 50,
            background: "#242424",
            borderBottom: "1px solid #333",
            display: "flex",
            alignItems: "center",
            padding: "0 12px",
            flexShrink: 0,
          }}
        >
          {header}
        </header>

        {/* ───── PAGE CONTENT ───── */}
        <main
          style={{
            flex: 1,
            display: "flex",
            padding: 2,
            width: "100%",
            alignSelf: "stretch",
            minHeight: 0, // 🔑 REQUIRED
          }}
        >
          {/* ✅ ONLY SCROLLING CONTAINER */}
          <div
            style={{
              flex: 1,
              overflow: "auto",
              minHeight: 0,
            }}
          >
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}