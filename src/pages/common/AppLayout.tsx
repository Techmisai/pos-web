import React from "react";
import { useUIStore } from "@/store/ui.store";
import { GlobalLoader } from "@/pages/common/GlobalLoader";
import { NotificationBar } from "@/pages/common/NotificationBar";

export function AppLayout({
  sidebar,
  header,
  children,
}: {
  sidebar: React.ReactNode;
  header: React.ReactNode;
  children: React.ReactNode;
}) {
  const loading = useUIStore((s) => s.loadingCount > 0);

  return (
    <>
      {/* ===== GLOBAL OVERLAYS ===== */}
      {loading && <GlobalLoader />}
      <NotificationBar />

      <div
        style={{
          display: "flex",
          height: "100vh",
          background: "#0f0f0f",
          color: "#eaeaea",
          overflow: "hidden",
        }}
      >
        {/* ───── SIDEBAR ───── */}
        <aside
          style={{
            width: 230,
            background: "#161616",
            borderRight: "1px solid #2a2a2a",
            display: "flex",
            flexDirection: "column",
            flexShrink: 0,
          }}
        >
          {sidebar}
        </aside>

        {/* ───── MAIN AREA ───── */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            minWidth: 0,
          }}
        >
          {/* ───── HEADER ───── */}
          <header
            style={{
              position: "sticky",
              top: 0,
              zIndex: 100,
              height: 52,
              background: "#1e1e1e",
              borderBottom: "1px solid #2a2a2a",
              display: "flex",
              alignItems: "center",
              padding: "0 16px",
              flexShrink: 0,
            }}
          >
            {header}
          </header>

          {/* ───── CONTENT ───── */}
          <main
            style={{
              flex: 1,
              padding: 6,
              minWidth: 0,
              minHeight: 0,
            }}
          >
            <div
              style={{
                height: "100%",
                background: "#121212",
                borderRadius: 8,
                overflowY: "auto",
                overflowX: "hidden",
                minWidth: 0,
                minHeight: 0,
                padding: 8,
              }}
            >

              {children}
            </div>
          </main>
        </div>
      </div>
    </>
  );
}