import React, { useEffect, useState } from "react";
import {
  getUsers,
  createUser,
  setUserActive,
  deleteUser,
  updateUser,
  User,
} from "@/api/users.api";
import { Eye, EyeOff, Edit, Save, X } from "lucide-react";

export default function UserManagementPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("cashier_manager");
  const [loading, setLoading] = useState(false);

  // 👇 NEW STATE
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editPassword, setEditPassword] = useState("");
  const [showPasswordUserId, setShowPasswordUserId] = useState<string | null>(null);

  async function loadUsers() {
    const data = await getUsers();
    setUsers(data);
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function handleCreateUser() {
    if (!name.trim() || !password.trim()) return;

    try {
      setLoading(true);
      await createUser({
        name: name.trim(),
        password,
        role,
      });
      setName("");
      setPassword("");
      await loadUsers();
    } finally {
      setLoading(false);
    }
  }

  async function handleToggleActive(user: User) {
    await setUserActive(user.id, !user.isActive);
    await loadUsers();
  }

  async function handleDelete(user: User) {
    if (!confirm(`Delete user "${user.name}"?`)) return;
    await deleteUser(user.id);
    await loadUsers();
  }

  async function handleSavePassword(user: User) {
    if (!editPassword.trim()) return;

    await updateUser(user.id, { password: editPassword });
    setEditingUserId(null);
    setEditPassword("");
    await loadUsers();
  }

  return (
    <div className="menu-container pos-scroll user-page">
      {/* ───── HEADER + CREATE ───── */}
      <div className="user-header">
        <h2 className="menu-title">User Management</h2>

        <div className="menu-create-row user-create-row">
          <input
            placeholder="Username"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="cashier_manager">Cashier / Manager</option>
            <option value="captain">Captain</option>
            <option value="kitchenUser">Kitchen</option>
            <option value="owner">Owner</option>
          </select>

          <button
            className="btn-primary"
            onClick={handleCreateUser}
            disabled={loading}
          >
            Add User
          </button>
        </div>
      </div>

      {/* ───── TABLE HEADER ───── */}
      <div className="menu-table-header user-table-header">
        <span>Name</span>
        <span>Role</span>
        <span>Status</span>
        <span>Password</span>
        <span>Actions</span>
      </div>


      {/* ───── TABLE BODY ───── */}
      <div className="menu-table-body">
        {users.map((u) => {
          const isEditing = editingUserId === u.id;
          const isShowing = showPasswordUserId === u.id;

          return (
            <div
              key={u.id}
              className={`menu-table-row user-table-row ${
                !u.isActive ? "disabled" : ""
              }`}
            >
              <span>{u.name}</span>
              <span>{u.role}</span>
              <span>{u.isActive ? "ACTIVE" : "DISABLED"}</span>

              {/* PASSWORD COLUMN */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                {isEditing ? (
                  <input
                    type="text"
                    placeholder="New password"
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                  />
                ) : (
                  <input
                    type={isShowing ? "text" : "password"}
                    value="********"
                    disabled
                  />
                )}

                <button
                  className="icon-btn"
                  onClick={() =>
                    setShowPasswordUserId(isShowing ? null : u.id)
                  }
                >
                  {isShowing ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              {/* ACTIONS */}
              <div className="user-actions">
                {isEditing ? (
                  <>
                    <button
                      className="btn-primary"
                      onClick={() => handleSavePassword(u)}
                    >
                      <Save size={14} />
                    </button>
                    <button
                      className="btn-secondary"
                      onClick={() => {
                        setEditingUserId(null);
                        setEditPassword("");
                      }}
                    >
                      <X size={14} />
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className="btn-secondary"
                      onClick={() => {
                        setEditingUserId(u.id);
                        setEditPassword("");
                      }}
                    >
                      <Edit size={14} />
                    </button>

                    <button
                      className="btn-secondary"
                      onClick={() => handleToggleActive(u)}
                    >
                      {u.isActive ? "Disable" : "Enable"}
                    </button>

                    <button
                      className="btn-danger"
                      onClick={() => handleDelete(u)}
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {users.length === 0 && (
        <div className="menu-empty">No users found</div>
      )}
    </div>
  );
}