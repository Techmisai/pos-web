import React, { useEffect, useState } from "react";
import { useMenuStore, useOrderStore } from "@/store";
import { useBillingStore } from "@/store/billing.store";
import { useTableStore } from "@/store/table.store";

const PAGE_SIZE = 12;

export function MenuPanel() {
  const { items, loadMenus } = useMenuStore();
  const { addItem, order, reset: resetOrder } =
    useOrderStore();

  const { reset: resetBilling } =
    useBillingStore();

  const { reset: resetTable } =
    useTableStore();

  const [page, setPage] = useState(1);

  useEffect(() => {
    loadMenus().catch(() => {
      console.warn("Menu load failed – offline mode");
    });
  }, [loadMenus]);

  const handleAdd = async (id: string) => {
    if (!order) {
      alert("Please select a table first");
      return;
    }

    try {
      await addItem(id, 1);
    } catch {
      alert("Order action failed");
    }
  };

  /* ───────── Pagination logic ───────── */
  const totalPages = Math.ceil(items.length / PAGE_SIZE);
  const startIndex = (page - 1) * PAGE_SIZE;
  const paginatedItems = items.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  return (
    <div className="menu-container">
      {/* ───────── HEADER ───────── */}
      <div className="menu-header">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <h3
            className="menu-title"
            style={{
              margin: 0,
              paddingLeft: 6,
              display: "flex",
              alignItems: "center",
              lineHeight: "1.2",
            }}
          >
            Menu
          </h3>

          <span
            className="menu-count"
            style={{
              display: "flex",
              alignItems: "center",
              lineHeight: "1.2",
            }}
          >
            ({items.length} Item)
          </span>
        </div>

        {order && (
          <button
            className="order-back-link"
            onClick={() => {
              resetOrder();
              resetBilling();
              resetTable();
            }}
            onMouseEnter={(e) =>
              (e.currentTarget.style.background = "#1f2937")
            }
            onMouseLeave={(e) =>
              (e.currentTarget.style.background = "transparent")
            }
            style={{
              border: "2px solid #333",
              background: "transparent",
              color: "#e5e7eb",
              padding: "6px 12px",
              borderRadius: 8,
              cursor: "pointer",
            }}
          >
            ← Back to orders
          </button>
        )}
      </div>

      {/* ───────── EMPTY STATE ───────── */}
      {items.length === 0 && (
        <div className="menu-empty">
          No menu loaded
        </div>
      )}

      {/* ───────── MENU GRID ───────── */}
      <div className="menu-grid">
        {paginatedItems.map((i) => (
          <button
            key={i.id}
            disabled={!i.isEnabled}
            className={`menu-card ${
              i.isEnabled ? "enabled" : "disabled"
            }`}
            onClick={() => handleAdd(i.id)}
          >
            <div className="menu-name">{i.name}</div>
            <div className="menu-price">
              ₹{i.price}
            </div>
          </button>
        ))}
      </div>

      {/* ───────── PAGINATION ───────── */}
      {totalPages > 1 && (
        <div className="menu-pagination">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            ◀ Prev
          </button>

          <span className="menu-page-info">
            Page {page} / {totalPages}
          </span>

          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next ▶
          </button>
        </div>
      )}
    </div>
  );
}