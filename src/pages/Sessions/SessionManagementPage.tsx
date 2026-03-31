import React, { useEffect, useState } from "react";
import { useSessionStore } from "@/store/session.store";
import { getSetting } from "@/api/settings.api";

export default function SessionManagementPage() {
  const {
    allSessions,
    loadAllSessions,
    create,
    rename,
    activate,
    remove,
    updateTiming,
    deactivateAll,
  } = useSessionStore();

  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editStartTime, setEditStartTime] = useState("00:00");
  const [editEndTime, setEditEndTime] = useState("00:00");
  const [autoSessionEnabled, setAutoSessionEnabled] = useState(false);

  useEffect(() => {
    loadAllSessions();

    (async () => {
      try {
        const res = await getSetting("autoSession");
        setAutoSessionEnabled(res.data.enabled === true);
      } catch {
        setAutoSessionEnabled(false);
      }
    })();
  }, [loadAllSessions]);

  return (
    <div className="menu-container">
      <div className="menu-header">
        <h2 className="menu-title">Session Management</h2>
      </div>

      {autoSessionEnabled && (
        <div
          style={{
            background: "var(--bg-tertiary)",
            border: "1px solid var(--accent-warning)",
            color: "var(--accent-warning)",
            padding: "12px 16px",
            borderRadius: 12,
            marginBottom: 16,
            fontWeight: 700,
          }}
        >
          ⚠️ Auto Session enabled — manual controls locked
        </div>
      )}

      {/* CREATE */}
      <div className="menu-create-row">
        <input
          placeholder="New session name"
          value={newName}
          disabled={autoSessionEnabled}
          onChange={(e) => setNewName(e.target.value)}
          style={{
            background: "var(--input-bg)",
            border: "1px solid var(--input-border)",
            color: "var(--input-text)",
          }}
        />

        <button
          disabled={autoSessionEnabled}
          onClick={() => {
            if (!newName.trim()) return;
            create(newName.trim());
            setNewName("");
          }}
          style={{
            background: "var(--accent-primary)",
            color: "#fff",
            border: "none",
            cursor: autoSessionEnabled ? "not-allowed" : "pointer",
            opacity: autoSessionEnabled ? 0.5 : 1,
          }}
        >
          Add Session
        </button>

        <button
          style={{
            background: "var(--accent-danger)",
            color: "#fff",
            borderRadius: 10,
            padding: "10px 16px",
            border: "none",
            fontWeight: 700,
            width: "180px",
            cursor: "pointer",
          }}
          onClick={async () => {
            if (confirm("Deactivate ALL sessions?")) {
              await deactivateAll();
              alert("All sessions deactivated");
            }
          }}
        >
          Deactivate All
        </button>
      </div>

      {/* HEADER */}
      <div className="session-table-header">
        <span>Name</span>
        <span>Status</span>
        <span>Start</span>
        <span>End</span>
        <span>Actions</span>
      </div>

      {/* LIST */}
      {allSessions.map((s) => {
        const editing = editingId === s.id;

        return (
          <div
            key={s.id}
            className={`session-row ${s.isActive ? "active" : ""} ${
              s.isDeleted ? "ignored" : ""
            }`}
          >
            {/* NAME */}
            {editing ? (
              <input
                value={editName}
                disabled={autoSessionEnabled}
                onChange={(e) => setEditName(e.target.value)}
                style={{
                  background: "var(--input-bg)",
                  border: "1px solid var(--input-border)",
                  color: "var(--input-text)",
                }}
              />
            ) : (
              <span style={{ color: "var(--text-primary)" }}>{s.name}</span>
            )}

            {/* STATUS */}
            <span
              className={`session-status ${
                s.isActive ? "on" : "off"
              }`}
            >
              {s.isDeleted
                ? "DELETED"
                : s.isActive
                ? "ACTIVE"
                : "INACTIVE"}
            </span>

            {/* START */}
            {editing ? (
              <input
                type="time"
                value={editStartTime}
                onChange={(e) => setEditStartTime(e.target.value)}
                style={{
                  background: "var(--input-bg)",
                  border: "1px solid var(--input-border)",
                  color: "var(--input-text)",
                }}
              />
            ) : (
              <span style={{ color: "var(--text-primary)" }}>{s.startTime}</span>
            )}

            {/* END */}
            {editing ? (
              <input
                type="time"
                value={editEndTime}
                onChange={(e) => setEditEndTime(e.target.value)}
                style={{
                  background: "var(--input-bg)",
                  border: "1px solid var(--input-border)",
                  color: "var(--input-text)",
                }}
              />
            ) : (
              <span style={{ color: "var(--text-primary)" }}>{s.endTime}</span>
            )}

            {/* ACTIONS */}
            <div className="session-actions">
              {editing ? (
                <>
                  <button
                    className="primary"
                    onClick={async () => {
                      await rename(s.id, editName.trim());
                      await updateTiming(
                        s.id,
                        editStartTime,
                        editEndTime
                      );
                      setEditingId(null);
                    }}
                  >
                    Save
                  </button>
                  <button
                    className="secondary"
                    onClick={() => setEditingId(null)}
                  >
                    Cancel
                  </button>
                </>
              ) : (
                !s.isActive &&
                !s.isDeleted && (
                  <>
                    <button
                      className="primary"
                      onClick={() =>
                        confirm(`Activate "${s.name}"?`) &&
                        activate(s.name)
                      }
                    >
                      Activate
                    </button>
                    <button
                      className="secondary"
                      onClick={() => {
                        setEditingId(s.id);
                        setEditName(s.name);
                        setEditStartTime(s.startTime);
                        setEditEndTime(s.endTime);
                      }}
                    >
                      Edit
                    </button>
                    <button
                      className="danger"
                      onClick={() =>
                        confirm(`Delete "${s.name}"?`) &&
                        remove(s.id)
                      }
                    >
                      Delete
                    </button>
                  </>
                )
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}