import React, { useEffect, useState } from "react";
import { useTableStore } from "@/store/table.store";
import { TableStatus } from "@/domain/table";

export default function TableManagementPage() {
  const {
    allTables,
    loadAllTables,
    setStatus,
    createTable,
    disableTable,
  } = useTableStore();

  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState<number | "">("");

  useEffect(() => {
    loadAllTables();
  }, [loadAllTables]);

  return (
    <div className="menu-container">
      {/* HEADER */}
      <div className="menu-header">
        <h2 className="menu-title">Table Management</h2>
        <span className="menu-count">
          {allTables.length} tables (all)
        </span>
      </div>

      {/* CREATE TABLE */}
      <div
        style={{
          display: "flex",
          gap: 8,
          marginBottom: 16,
        }}
      >
        <input
          placeholder="Table name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="number"
          placeholder="Capacity"
          value={capacity}
          onChange={(e) =>
            setCapacity(
              e.target.value ? Number(e.target.value) : ""
            )
          }
        />

        <button
          onClick={async () => {
            if (!name.trim()) return;
            await createTable(name.trim(), capacity || undefined);
            setName("");
            setCapacity("");
          }}
        >
          Add
        </button>
      </div>

      {/* TABLE GRID */}
      <div className="menu-grid pos-scroll">
        {allTables.length === 0 && (
          <div className="menu-empty">
            No tables configured
          </div>
        )}

        {allTables.map((table) => (
          <div
            key={table.id}
            className={`table-card status-${table.status.toLowerCase()}`}
            style={{
              opacity: table.isActive ? 1 : 0.45,
            }}
          >
            {/* INFO */}
            <div>
              <div className="menu-name">
                {table.name}
              </div>

              <div style={{ fontSize: 12, opacity: 0.8 }}>
                Capacity: {table.capacity ?? "-"}
              </div>

              <div className="table-status">
                Status: {table.status}
              </div>

              {!table.isActive && (
                <div
                  style={{
                    fontSize: 11,
                    fontWeight: 700,
                    marginTop: 4,
                    color: "#f87171",
                  }}
                >
                  DISABLED
                </div>
              )}
            </div>

            {/* ACTIONS */}
            <div className="table-actions">
            {/* TO MAINTENANCE */}
            {table.status === "FREE" && (
                <button
                disabled={!table.isActive}
                onClick={() =>
                    setStatus(table.id, "MAINTENANCE")
                }
                >
                MAINT
                </button>
            )}

            {/* BACK TO FREE */}
            {table.status === "MAINTENANCE" && (
                <button
                disabled={!table.isActive}
                onClick={() =>
                    setStatus(table.id, "FREE")
                }
                >
                FREE
                </button>
            )}

            {/* DISABLE (only when FREE) */}
            <button
            disabled={
                !table.isActive ||
                table.status !== "FREE"
            }
            onClick={() => {
                const ok = window.confirm(
                `Disable table ${table.name}?\n\nThis action cannot be undone.`
                );

                if (ok) {
                disableTable(table.id);
                }
            }}
            >
            Disable
            </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}