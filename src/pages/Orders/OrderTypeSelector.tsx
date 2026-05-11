import React, { useEffect } from "react";
import { OrderType, PriceType } from "@/domain";
import { useSettingsStore } from "@/store/settings.store";

const ORDER_TYPES: {
  type: OrderType;
  label: string;
  shortcut: string;
}[] = [
  { type: "QO", label: "Quick Order", shortcut: "1" },
  { type: "DINE_IN", label: "Dine In", shortcut: "2" },
  // { type: "DELIVERY", label: "Delivery", shortcut: "3" },
];

interface OrderTypeSelectorProps {
  value: OrderType | null;
  onChange: (type: OrderType) => void;
  
  // NEW: Order mode props
  orderMode?: string;
  onOrderModeChange?: (mode: string) => void;
  availableModes?: PriceType[];
  loadingModes?: boolean;
}

export function OrderTypeSelector({
  value,
  onChange,
  orderMode,
  onOrderModeChange,
  availableModes = [],
  loadingModes = false,
}: OrderTypeSelectorProps) {

  const { classicUi, loadClassicUi } = useSettingsStore();

  useEffect(() => {
    loadClassicUi();
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;

      if (e.key === "1") {
        onChange("QO");
      }

      if (classicUi && e.key === "2") {
        onChange("DINE_IN");
      }

      // Mode shortcuts (Alt+1, Alt+2, etc.)
      if (e.altKey && onOrderModeChange && availableModes.length > 0) {
        const modeIndex = parseInt(e.key) - 1;
        if (modeIndex >= 0 && modeIndex < availableModes.length) {
          e.preventDefault();
          onOrderModeChange(availableModes[modeIndex].code);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [onChange, onOrderModeChange, classicUi, availableModes]);

  const visibleTypes = classicUi
    ? ORDER_TYPES
    : ORDER_TYPES.filter((t) => t.type === "QO");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {/* ========== ORDER TYPE SELECTOR ========== */}
      <div
        style={{
          display: "flex",
          gap: 4,
          padding: 4,
          borderRadius: 10,
          background: "var(--bg-secondary)",
          border: "1px solid var(--border-color)",
          width: "fit-content",
        }}
      >
        {visibleTypes.map(({ type, label, shortcut }) => {
          const active = value === type;

          return (
            <button
              key={type}
              onClick={() => onChange(type)}
              style={{
                padding: "8px 16px",
                borderRadius: 8,
                border: "none",
                cursor: "pointer",
                fontSize: 13,
                fontWeight: 500,
                background: active ? "var(--accent-primary)" : "transparent",
                color: active ? "#fff" : "var(--text-secondary)",
                transition: "all 0.15s ease",
              }}
              title={`Shortcut: ${shortcut}`}
            >
              {label}
            </button>
          );
        })}
      </div>

      {/* ========== ORDER MODE SELECTOR (NEW) ========== */}
      {onOrderModeChange && availableModes.length > 0 && (
        <div
          style={{
            display: "flex",
            gap: 4,
            padding: 4,
            borderRadius: 10,
            background: "var(--bg-tertiary)",
            border: "1px solid var(--border-color)",
            width: "fit-content",
          }}
        >
          {loadingModes ? (
            <span style={{ padding: "8px 12px", fontSize: 12, color: "var(--text-muted)" }}>
              Loading modes...
            </span>
          ) : (
            availableModes
              .filter((m) => m.isActive)
              .map((mode, index) => {
                const active = orderMode === mode.code;

                return (
                  <button
                    key={mode.id}
                    onClick={() => onOrderModeChange(mode.code)}
                    style={{
                      padding: "6px 14px",
                      borderRadius: 8,
                      border: active ? "1px solid var(--accent-primary)" : "1px solid transparent",
                      cursor: "pointer",
                      fontSize: 12,
                      fontWeight: active ? 600 : 400,
                      background: active ? "var(--accent-primary-light)" : "transparent",
                      color: active ? "var(--accent-primary)" : "var(--text-secondary)",
                      transition: "all 0.15s ease",
                    }}
                    title={
                      mode.description
                        ? `${mode.description} (Alt+${index + 1})`
                        : `Shortcut: Alt+${index + 1}`
                    }
                  >
                    {mode.name}
                    {mode.multiplier !== 1.0 && (
                      <span style={{ fontSize: 10, marginLeft: 4, opacity: 0.7 }}>
                        {mode.multiplier > 1 ? "+" : ""}{Math.round((mode.multiplier - 1) * 100)}%
                      </span>
                    )}
                  </button>
                );
              })
          )}
        </div>
      )}
    </div>
  );
}