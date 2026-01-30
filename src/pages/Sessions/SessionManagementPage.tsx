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
  } = useSessionStore();

  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");
  const [editStartTime, setEditStartTime] = useState("00:00");
  const [editEndTime, setEditEndTime] = useState("00:00");
  const [autoSessionEnabled, setAutoSessionEnabled] = useState(false);
  const deactivateAll = useSessionStore((s) => s.deactivateAll);

  const handleDeactivateAll = async () => {
    const ok = window.confirm(
      "⚠️ This will deactivate ALL active sessions. Continue?"
    );

    if (!ok) return;

    await deactivateAll();
    alert("All sessions deactivated");
  };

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
      {/* HEADER */}
      <div className="menu-header">
        <h2 className="menu-title">Session Management</h2>
      </div>

      {/* AUTO SESSION WARNING */}
      {autoSessionEnabled && (
        <div
          style={{
            background: "#1f2933",
            border: "1px solid #f59e0b",
            color: "#fbbf24",
            padding: "12px 16px",
            borderRadius: 10,
            marginBottom: 16,
            fontWeight: 600,
          }}
        >
          ⚠️ Auto Session is enabled.  
          Disable it from <b>Settings → Auto Session</b> to manage sessions manually.
        </div>
      )}

      {/* CREATE SESSION */}
      <div className="menu-create-row">
        <input
          placeholder="New session name"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          disabled={autoSessionEnabled}
        />

        <button
          disabled={autoSessionEnabled}
          onClick={() => {
            if (!newName.trim()) return;
            create(newName.trim());
            setNewName("");
          }}
        >
          Add Session
        </button>
        <button
          onClick={handleDeactivateAll}
          style={{
            backgroundColor: "#c62828",
            color: "#fff",
            padding: "10px 16px",
            borderRadius: 6,
            border: "none",
            cursor: "pointer",
          }}
        >
          Deactivate All Sessions
        </button>
      </div>

      {/* TABLE HEADER */}
      <div className="session-table-header">
        <span>Name</span>
        <span>Status</span>
        <span>Start</span>
        <span>End</span>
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
                  disabled={autoSessionEnabled}
                  onChange={(e) => setEditName(e.target.value)}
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

              {/* START TIME */}
              {isEditing && !isIgnored ? (
                <input
                  type="time"
                  value={editStartTime}
                  disabled={autoSessionEnabled}
                  onChange={(e) => setEditStartTime(e.target.value)}
                />
              ) : (
                <span>{s.startTime}</span>
              )}

              {/* END TIME */}
              {isEditing && !isIgnored ? (
                <input
                  type="time"
                  value={editEndTime}
                  disabled={autoSessionEnabled}
                  onChange={(e) => setEditEndTime(e.target.value)}
                />
              ) : (
                <span>{s.endTime}</span>
              )}

              {/* ACTIONS */}
              {isEditing && !isIgnored ? (
                <div className="session-actions">
                  <button
                    className="primary"
                    disabled={autoSessionEnabled}
                    onClick={async () => {
                      if (!editName.trim()) return;

                      if (editStartTime === editEndTime) {
                        alert("Start and end time cannot be same");
                        return;
                      }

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
                </div>
              ) : (
                <div className="session-actions">
                  {!s.isActive && !s.isDeleted && (
                    <>
                      <button
                        className="primary"
                        disabled={autoSessionEnabled}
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
                        disabled={autoSessionEnabled}
                        onClick={() => {
                          setEditingId(s.id);
                          setEditName(s.name);
                          setEditStartTime(s.startTime ?? "00:00");
                          setEditEndTime(s.endTime ?? "00:00");
                        }}
                      >
                        Edit
                      </button>

                      <button
                        className="danger"
                        disabled={autoSessionEnabled}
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