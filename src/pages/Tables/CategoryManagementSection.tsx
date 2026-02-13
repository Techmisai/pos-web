import React, { useState } from "react";
import { useTableStore } from "@/store/table.store";
import { FiEdit, FiTrash2, FiSave, FiX } from "react-icons/fi";

export default function CategoryManagementSection() {
  const {
    categories,
    createCategory,
    updateCategory,
    disableCategory,
  } = useTableStore();

  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  return (
    <div className="category-container">

      {/* CREATE SECTION */}
      <div className="category-create-card">
        <input
          className="category-input"
          placeholder="Enter category name..."
          value={newName}
          onChange={(e) => setNewName(e.target.value.toUpperCase())}
        />

        <button
          className="category-add-btn"
          onClick={() => {
            if (!newName.trim()) return;
            createCategory(newName.trim());
            setNewName("");
          }}
        >
          Add Category
        </button>
      </div>

      {/* LIST SECTION */}
      <div className="category-list">

        {categories.length === 0 && (
          <div className="category-empty">
            No categories created yet.
          </div>
        )}

        {categories.map((cat) => {
          const isEditing = editingId === cat.id;

          return (
            <div key={cat.id} className="category-row">

              {isEditing ? (
                <input
                  className="category-input small"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
              ) : (
                <span className="category-name">
                  {cat.name}
                </span>
              )}

              <div className="category-actions">
                {isEditing ? (
                  <>
                    <button
                      className="icon-btn success"
                      onClick={() => {
                        if (!editName.trim()) return;
                        updateCategory(cat.id, {
                          name: editName.trim(),
                        });
                        setEditingId(null);
                      }}
                    >
                      <FiSave size={14} />
                    </button>

                    <button
                      className="icon-btn"
                      onClick={() => setEditingId(null)}
                    >
                      <FiX size={14} />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className="icon-btn"
                      onClick={() => {
                        setEditingId(cat.id);
                        setEditName(cat.name);
                      }}
                    >
                      <FiEdit size={14} />
                    </button>

                    <button
                      className="icon-btn danger"
                      onClick={() => {
                        if (confirm(`Disable ${cat.name}?`)) {
                          disableCategory(cat.id);
                        }
                      }}
                    >
                      <FiTrash2 size={14} />
                    </button>
                  </>
                )}
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}