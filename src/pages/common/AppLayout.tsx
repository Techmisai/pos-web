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
  const serverDown = useUIStore((s) => s.serverDown);

  return (
    <>
      <NotificationBar />

      <div
        style={{
          display: "flex",
          height: "100vh",
          background: "var(--bg-primary)",
          color: "var(--text-primary)",
          overflow: "hidden",
        }}
      >
        <aside
          style={{
            width: 230,
            background: "var(--sidebar-bg)",
            borderRight: "1px solid var(--border-color)",
            display: "flex",
            flexDirection: "column",
            flexShrink: 0,
          }}
        >
          {sidebar}
        </aside>

        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            minWidth: 0,
          }}
        >
          <header
            style={{
              position: "sticky",
              top: 0,
              zIndex: 100,
              height: 52,
              background: "var(--header-bg)",
              borderBottom: "1px solid var(--border-color)",
              display: "flex",
              alignItems: "center",
              padding: "0 16px",
              flexShrink: 0,
            }}
          >
            {header}
          </header>

          <main
            style={{
              flex: 1,
              padding: 6,
              minWidth: 0,
              minHeight: 0,
              position: "relative",
            }}
          >
            {(loading || serverDown) && <GlobalLoader />}

            <div
              style={{
                height: "100%",
                background: "var(--bg-secondary)",
                borderRadius: 8,
                overflowY: "auto",
                overflowX: "hidden",
                padding: 0,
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