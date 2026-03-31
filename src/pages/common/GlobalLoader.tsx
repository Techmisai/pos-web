import React from "react";
import { useUIStore } from "@/store/ui.store";

export function GlobalLoader() {
  const serverDown = useUIStore((s) => s.serverDown);

  return (
    <div className="global-loader">
      {serverDown ? (
        <div className="server-down">
          <div className="server-icon">
            <svg viewBox="0 0 24 24" width="90" height="90">
              <path
                d="M3 5h18v4H3zm0 6h18v4H3zm0 6h18v2H3z"
                fill="var(--text-primary)"
                opacity="0.25"
              />
              <circle cx="18" cy="18" r="4" fill="var(--accent-danger)" />
              <path
                d="M16.5 16.5l3 3m0-3l-3 3"
                stroke="var(--text-primary)"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <div className="server-text">Server Not Reachable</div>
          <div className="server-sub">Waiting for connection...</div>
        </div>
      ) : (
        <div className="spinner" />
      )}
    </div>
  );
}