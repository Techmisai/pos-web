import React, { useEffect, useState } from "react";
import { useSessionStore } from "@/store/session.store";

export default function SessionManagementPage() {
  const {
    allSessions,
    loadAllSessions,
    create,
    rename,
    activate,
    remove,
  } = useSessionStore();

  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  useEffect(() => {
    loadAllSessions();
  }, [loadAllSessions]);

  return (
    <div className="menu-container">
      {/* HEADER */}
      <div className="menu-header">
        <h2 className="menu-title">Session Management</h2>
      </div>

      {/* CREATE SESSION */}
      <div className="menu-create-row">
        <input
          placeholder="New session name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
        />

        <button
          onClick={() => {
            if (!newName.trim()) return;
            create(newName.trim());
            setNewName("");
          }}
        >
          Add Session
        </button>
      </div>

      {/* TABLE HEADER */}
      <div className="menu-table-header">
        <span>Name</span>
        <span>Status</span>
        <span>Actions</span>
      </div>

      {/* SESSION LIST */}
      <div className="menu-table-body">
        {allSessions.map((s) => {
          const isEditing = editingId === s.id;
          const isIgnored = s.isDeleted;

          return (
            <div
              key={s.id}
              className={`session-row ${
                s.isActive ? "active" : ""
              } ${isIgnored ? "ignored" : ""}`}
            >
              {/* NAME */}
              {isEditing && !isIgnored ? (
                <input
                  value={editName}
                  onChange={(e) =>
                    setEditName(e.target.value)
                  }
                />
              ) : (
                <span>{s.name}</span>
              )}

              {/* STATUS */}
              <span className="session-status">
                {s.isDeleted
                  ? "DELETED"
                  : s.isActive
                  ? "ACTIVE"
                  : "INACTIVE"}
              </span>

              {/* ACTIONS */}
              {isEditing && !isIgnored ? (
                <div className="session-actions">
                  <button
                    className="primary"
                    onClick={() => {
                      if (!editName.trim()) return;
                      rename(s.id, editName.trim());
                      setEditingId(null);
                    }}
                  >
                    Save
                  </button>

                  <button
                    className="secondary"
                    onClick={() =>
                      setEditingId(null)
                    }
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <div className="session-actions">
                  {!s.isActive && !s.isDeleted && (
                    <>
                      <button
                        className="primary"
                        onClick={() => {
                          if (
                            confirm(
                              `Switch to "${s.name}" session?`
                            )
                          ) {
                            activate(s.name);
                          }
                        }}
                      >
                        Activate
                      </button>

                      <button
                        className="secondary"
                        onClick={() => {
                          setEditingId(s.id);
                          setEditName(s.name);
                        }}
                      >
                        Rename
                      </button>

                      <button
                        className="danger"
                        onClick={() => {
                          if (
                            confirm(
                              `Delete session "${s.name}"?\n\nThis cannot be undone.`
                            )
                          ) {
                            remove(s.id);
                          }
                        }}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}