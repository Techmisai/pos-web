import React, { useEffect, useState } from "react";
import { useMenuStore, useOrderStore } from "@/store";

const PAGE_SIZE = 12;

export function MenuPanel() {
  const { items, loadMenus } = useMenuStore();
  const { addItem, order } = useOrderStore();

  const [page, setPage] = useState(1);

  useEffect(() => {
    loadMenus().catch(() => {
      console.warn("Menu load failed – offline mode");
    });
  }, []);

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
      <div className="menu-header">
        <h3 className="menu-title">Menu</h3>
        <span className="menu-count">
          {items.length} Items
        </span>
      </div>

      {items.length === 0 && (
        <div className="menu-empty">No menu loaded</div>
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
            <div className="menu-price">₹{i.price}</div>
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