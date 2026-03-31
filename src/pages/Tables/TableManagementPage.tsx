import React, { useEffect, useState } from "react";
import { useTableStore } from "@/store/table.store";
import {
  FiEdit,
  FiSave,
  FiX,
  FiTrash2,
  FiXOctagon,
} from "react-icons/fi";
import CategoryManagementSection from "./CategoryManagementSection";
import { GrVmMaintenance } from "react-icons/gr";
import { Settings, Settings2, Workflow } from "lucide-react";

export default function TableManagementPage() {
  const {
    allTables,
    categories,
    loadAllTables,
    loadCategories,
    createTable,
    updateTable,
    setStatus,
    disableTable,
  } = useTableStore();

  const [mode, setMode] = useState<"TABLE" | "CATEGORY">("TABLE");

  /* ───────── CREATE FORM ───────── */
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState<number | "">("");
  const [categoryId, setCategoryId] = useState("");
  const [isPremium, setIsPremium] = useState(false);

  /* ───────── EDIT STATE ───────── */
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editCapacity, setEditCapacity] = useState<number | "">("");
  const [editCategoryId, setEditCategoryId] = useState("");
  const [editPremium, setEditPremium] = useState(false);

  const isCreateValid =
    name.trim() !== "" &&
    capacity !== "" &&
    Number(capacity) > 0 &&
    categoryId !== "";

  useEffect(() => {
    loadAllTables();
    loadCategories();
  }, []);

  /* ───────── STATUS COLORS ───────── */

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "FREE": return { border: "2px solid var(--accent-success)" };
      case "OCCUPIED": return { border: "2px solid var(--accent-danger)" };
      case "BILLING": return { border: "2px solid var(--accent-primary)" };
      case "MAINTENANCE": return { border: "2px solid var(--text-tertiary)" };
      default:
        return {};
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status) {
      case "FREE": return "var(--accent-success)";
      case "OCCUPIED": return "var(--accent-danger)";
      case "BILLING": return "var(--accent-primary)";
      case "MAINTENANCE": return "var(--text-tertiary)";
      default: return "var(--text-tertiary)";
    }
  };

  return (
    <div className="menu-container">

      {/* ───────── HEADER ───────── */}
      <div className="menu-header">
        <h2 className="menu-title">Table Management</h2>

        <div className="menu-header-tabs">
          <button
            className={`menu-tab-btn ${mode === "TABLE" ? "active" : ""}`}
            onClick={() => setMode("TABLE")}
          >
            Tables
          </button>

          <button
            className={`menu-tab-btn ${mode === "CATEGORY" ? "active" : ""}`}
            onClick={() => setMode("CATEGORY")}
          >
            Categories
          </button>
        </div>
      </div>

      {/* ───────────────── TABLE MODE ───────────────── */}
      {mode === "TABLE" && (
        <>
          {/* ───────── CREATE ───────── */}
          <div className="menu-create-card">
            <div className="table-create-grid">

              <input
                className="menu-input"
                placeholder="Table name"
                value={name}
                onChange={(e) =>
                  setName(e.target.value.toUpperCase())
                }
              />

              <input
                className="menu-input"
                type="number"
                placeholder="Capacity"
                value={capacity}
                onChange={(e) =>
                  setCapacity(
                    e.target.value ? Number(e.target.value) : ""
                  )
                }
              />

              <select
                className="menu-input"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <option value="">Select Category</option>
                {categories
                  .filter((c) => c.isActive)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>

              <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input
                  type="checkbox"
                  checked={isPremium}
                  onChange={(e) => setIsPremium(e.target.checked)}
                />
                Premium
              </label>

              <button
                className="menu-add-btn"
                disabled={!isCreateValid}
                onClick={() => {
                  createTable(
                    name.trim(),
                    capacity || undefined,
                    isPremium,
                    categoryId || null
                  );

                  setName("");
                  setCapacity("");
                  setCategoryId("");
                  setIsPremium(false);
                }}
              >
                Add
              </button>

            </div>
          </div>

          {/* ───────── GRID ───────── */}
          <div className="menu-grid pos-scroll">
            {allTables.map((table) => {
              const isEditing = editingId === table.id;

              return (
                <div
                  key={table.id}
                  className="table-card"
                  style={{
                    ...getStatusStyle(table.status),
                    opacity: table.isActive ? 1 : 0.4,
                    position: "relative",
                  }}
                >

                  {/* ───────── EDIT MODE ───────── */}
                  {isEditing && table.status === "FREE" ? (
                    <div className="table-edit-container">

                      <div className="table-edit-grid">

                        <input
                          className="menu-input compact"
                          value={editName}
                          onChange={(e) =>
                            setEditName(e.target.value.toUpperCase())
                          }
                          placeholder="Table name"
                        />

                        <input
                          className="menu-input compact"
                          type="number"
                          value={editCapacity}
                          onChange={(e) =>
                            setEditCapacity(
                              e.target.value ? Number(e.target.value) : ""
                            )
                          }
                          placeholder="Capacity"
                        />

                        <select
                          className="menu-input compact"
                          value={editCategoryId ?? ""}
                          onChange={(e) =>
                            setEditCategoryId(e.target.value)
                          }
                        >
                          <option value="">No Category</option>
                          {categories
                            .filter((c) => c.isActive)
                            .map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                        </select>

                        <label className="table-edit-checkbox">
                          <input
                            type="checkbox"
                            checked={editPremium}
                            onChange={(e) =>
                              setEditPremium(e.target.checked)
                            }
                          />
                          Premium
                        </label>

                      </div>

                      <div className="table-edit-actions">
                        <button
                          className="icon-btn success"
                          onClick={() => {
                            updateTable(table.id, {
                              name: editName,
                              capacity:
                                editCapacity === ""
                                  ? undefined
                                  : Number(editCapacity),
                              categoryId: editCategoryId || null,
                              isPremium: editPremium,
                            });
                            setEditingId(null);
                          }}
                        >
                          <FiSave />
                        </button>

                        <button
                          className="icon-btn"
                          onClick={() => setEditingId(null)}
                        >
                          <FiX />
                        </button>
                      </div>

                    </div>
                  ) : (
                    <>
                      {/* ───────── VIEW MODE ───────── */}
                      {table.isPremium && (
                        <div
                          style={{
                            position: "absolute",
                            top: 6,
                            right: 8,
                            color: "gold",
                            fontSize: 16,
                          }}
                        >
                          ⭐
                        </div>
                      )}

                      <div>
                        <div className="menu-name">
                          {table.name}
                        </div>

                        <div style={{ fontSize: 12, fontWeight: 600 }}>
                          {table.category?.name ?? "No Category"}
                        </div>

                        <div style={{ fontSize: 12, opacity: 0.8 }}>
                          Capacity: {table.capacity ?? "-"}
                        </div>

                        <div
                          style={{
                            fontSize: 11,
                            fontWeight: 700,
                            marginTop: 6,
                            padding: "3px 8px",
                            borderRadius: 6,
                            display: "inline-block",
                            background: getStatusBadgeColor(table.status),
                            color: "#fff",
                          }}
                        >
                          {table.status}
                        </div>
                      </div>

                      <div className="table-actions">

                        <button
                          className="icon-btn"
                          onClick={() => {
                            setEditingId(table.id);
                            setEditName(table.name);
                            setEditCapacity(table.capacity ?? "");
                            setEditCategoryId(table.categoryId ?? "");
                            setEditPremium(table.isPremium);
                          }}
                        >
                          <FiEdit />
                        </button>

                        {/* DELETE (only FREE) */}
                        {table.status === "FREE" && table.isActive && (
                          <button
                            className="icon-btn danger"
                            onClick={() => {
                              if (
                                confirm(`Delete table ${table.name}?`)
                              ) {
                                disableTable(table.id);
                              }
                            }}
                          >
                            <FiTrash2 />
                          </button>
                        )}

                        {table.status === "FREE" && (
                          <button
                            onClick={() =>
                              setStatus(table.id, "MAINTENANCE")
                            }
                          >
                            <FiXOctagon />
                          </button>
                        )}

                        {table.status === "MAINTENANCE" && (
                          <button
                            onClick={() =>
                              setStatus(table.id, "FREE")
                            }
                          >
                            FREE
                          </button>
                        )}

                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}

      {/* ───────── CATEGORY TAB ───────── */}
      {mode === "CATEGORY" && (
        <CategoryManagementSection />
      )}

    </div>
  );
}