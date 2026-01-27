import React, { useEffect, useMemo, useState } from "react";
import { useMenuStore } from "@/store/menu.store";
import { useSessionStore } from "@/store/session.store";
import { toggleSessionOverride } from "@/api/menu.api";

const PAGE_SIZE = 8;

export default function MenuManagementPage() {
  const {
    allItems,
    loadAllMenus,
    create,
    update,
    toggle,
    toggleSessionOverride,
    remove,
  } = useMenuStore();

  const { sessions, loadSessions } = useSessionStore();

  /* ---------- FILTER ---------- */
  const [sessionFilter, setSessionFilter] = useState("ALL");

  /* ---------- CREATE ---------- */
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState<number | "">("");
  const [newSession, setNewSession] = useState("");

  /* ---------- EDIT ---------- */
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState<number | "">("");
  const [editSession, setEditSession] = useState("");

  /* ---------- PAGINATION ---------- */
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadAllMenus();
    loadSessions();
  }, []);

  /* ---------- FILTER ---------- */
  const filtered = useMemo(() => {
    return sessionFilter === "ALL"
      ? allItems
      : allItems.filter((i) => i.session === sessionFilter);
  }, [allItems, sessionFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filtered.length / PAGE_SIZE)
  );

  const pagedItems = filtered.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  useEffect(() => {
    setPage(1);
  }, [sessionFilter]);

  return (
    <div className="menu-container">
      {/* HEADER */}
      <div className="menu-header">
        <h2 className="menu-title">Menu Management</h2>

        <select
          value={sessionFilter}
          onChange={(e) => setSessionFilter(e.target.value)}
        >
          <option value="ALL">All Sessions</option>
          {sessions.map((s) => (
            <option key={s.id} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      {/* CREATE */}
      <div className="menu-create-row">
        <input
          placeholder="Item name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />

        <input
          type="number"
          placeholder="Price"
          value={newPrice}
          onChange={(e) =>
            setNewPrice(
              e.target.value ? Number(e.target.value) : ""
            )
          }
        />

        <select
          value={newSession}
          onChange={(e) => setNewSession(e.target.value)}
        >
          <option value="">Select Session</option>
          {sessions.map((s) => (
            <option key={s.id} value={s.name}>
              {s.name}
            </option>
          ))}
        </select>

        <button
          onClick={() => {
            if (!newName || newPrice === "" || !newSession)
              return;
            create(newName, Number(newPrice), newSession);
            setNewName("");
            setNewPrice("");
            setNewSession("");
          }}
        >
          Add
        </button>
      </div>

      {/* TABLE HEADER */}
      <div className="menu-table-header">
        <span>Name</span>
        <span>Price</span>
        <span>Session</span>
        <span>Enabled</span>
        <span>Override</span>
      </div>

      {/* TABLE BODY */}
      <div className="menu-table-body pos-scroll">
        {pagedItems.map((item) => {
          const isEditing = editingId === item.id;

          return (
            <div
              key={item.id}
              className={`menu-table-row ${
                !item.isActive ? "disabled" : ""
              }`}
            >
              {isEditing ? (
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
              ) : (
                <span>{item.name}</span>
              )}

              {isEditing ? (
                <input
                  type="number"
                  value={editPrice}
                  onChange={(e) =>
                    setEditPrice(
                      e.target.value ? Number(e.target.value) : ""
                    )
                  }
                />
              ) : (
                <span>₹{item.price}</span>
              )}

              {isEditing ? (
                <select
                  value={editSession}
                  onChange={(e) =>
                    setEditSession(e.target.value)
                  }
                >
                  {sessions.map((s) => (
                    <option key={s.id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              ) : (
                <span>{item.session}</span>
              )}

              <label className="pos-toggle">
                <input
                  type="checkbox"
                  checked={item.isEnabled}
                  disabled={!item.isActive}
                  onChange={(e) =>
                    toggle(item.id, e.target.checked)
                  }
                />
                <span className="slider" />
              </label>

              <label className="pos-toggle">
                <input
                  type="checkbox"
                  checked={item.sessionOverride}
                  disabled={!item.isActive}
                  onChange={(e) =>
                    toggleSessionOverride(item.id, e.target.checked)
                  }
                />
                <span className="slider" />
              </label>

              {isEditing ? (
                <div className="menu-actions">
                  <button
                    onClick={() => {
                      if (editPrice === "") return;
                      update(item.id, {
                        name: editName,
                        price: Number(editPrice),
                        session: editSession,
                      });
                      setEditingId(null);
                    }}
                  >
                    Save
                  </button>
                  <button onClick={() => setEditingId(null)}>
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="menu-actions">
                  <button
                    disabled={!item.isActive}
                    onClick={() => {
                      setEditingId(item.id);
                      setEditName(item.name);
                      setEditPrice(item.price);
                      setEditSession(item.session);
                    }}
                  >
                    Edit
                  </button>
                  <button
                    className="danger"
                    disabled={!item.isActive}
                    onClick={() => {
                      if (confirm(`Delete ${item.name}?`)) {
                        remove(item.id);
                      }
                    }}
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* PAGINATION */}
      <div className="menu-pagination">
        <button
          disabled={page === 1}
          onClick={() => setPage(page - 1)}
        >
          Prev
        </button>
        <span>
          Page {page} / {totalPages}
        </span>
        <button
          disabled={page === totalPages}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>
    </div>
  );
}