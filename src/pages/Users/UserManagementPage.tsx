import React, { useEffect, useState } from "react";
import {
  getUsers,
  createUser,
  setUserActive,
  deleteUser,
  updateUser,
} from "@/api/users.api";
import { Eye, EyeOff, Edit, Save, X } from "lucide-react";
import { User } from "@/domain/user";
import { useAuthStore } from "@/store/auth.store";

export default function UserManagementPage() {
  const currentUser = useAuthStore((s) => s.user);

  const [users, setUsers] = useState<User[]>([]);
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("cashier_manager");

  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [editPassword, setEditPassword] = useState("");
  const [showPasswordUserId, setShowPasswordUserId] =
    useState<string | null>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    const data = await getUsers();

    data.sort((a, b) => {
      if (a.role !== b.role) {
        return a.role.localeCompare(b.role);
      }
      return (a.sequence ?? 0) - (b.sequence ?? 0);
    });

    setUsers(data);
  }

  async function handleCreateUser() {
    if (!name.trim() || !password.trim()) return;

    await createUser({ name: name.trim(), password, role });
    setName("");
    setPassword("");
    await loadUsers();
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
    <div className="user-page">
      <h2 className="page-title">User Management</h2>

      {/* CREATE TOOLBAR */}
      <div
        className="menu-create-row"
        style={{ display: "flex", gap: 16, marginBottom: 16 }}
      >
        <input
          placeholder="Username"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <select value={role} onChange={(e) => setRole(e.target.value)}>
          <option value="cashier_manager">Cashier / Manager</option>
          <option value="captain">Captain</option>
          <option value="kitchenUser">Kitchen</option>
          <option value="waiter">Waiter</option>
          {/* <option value="owner">Owner</option> */}
        </select>

        <button className="btn-primary" onClick={handleCreateUser}>
          Add User
        </button>
      </div>

      {/* TABLE HEADER */}
      <div className="user-table-header">
        <span>Seq</span>
        <span>Name</span>
        <span>Role</span>
        <span>Status</span>
        <span>Password</span>
        <span className="right">Actions</span>
      </div>

      {/* TABLE BODY */}
      <div className="user-table-body">
        {users.map((u) => {
          const isEditing = editingUserId === u.id;
          const isShowing = showPasswordUserId === u.id;
          const isCurrentUser = currentUser?.id === u.id;

          const canViewPassword =
            !isCurrentUser &&
            !(
              currentUser?.role === "cashier_manager" &&
              u.role === "cashier_manager"
            );

          return (
            <div
              key={u.id}
              className={`user-row ${!u.isActive ? "disabled" : ""}`}
            >
              {/* SEQUENCE */}
              <span className="seq">{u.sequence ?? "-"}</span>
              
              {/* NAME */}
              <span className="name">
                {u.name}
                {isCurrentUser && (
                  <span style={{ marginLeft: 6, fontSize: 12, opacity: 0.6 }}>
                    (You)
                  </span>
                )}
              </span>

              {/* ROLE */}
              <span className="role">{u.role}</span>

              {/* STATUS */}
              <span
                className={`status ${u.isActive ? "active" : "inactive"}`}
              >
                {u.isActive ? "ACTIVE" : "DISABLED"}
              </span>

              {/* PASSWORD */}
              <div className="password-cell">
                {isEditing ? (
                  <input
                    className="password-edit"
                    value={editPassword}
                    onChange={(e) => setEditPassword(e.target.value)}
                    placeholder="New password"
                    autoFocus
                    disabled={!canViewPassword}
                  />
                ) : (
                  <>
                    <span className="password-mask">
                      {canViewPassword && isShowing
                        ? u.password
                        : "••••••••"}
                    </span>

                    {canViewPassword && (
                      <button
                        className="icon-btn"
                        onClick={() =>
                          setShowPasswordUserId(isShowing ? null : u.id)
                        }
                      >
                        {isShowing ? (
                          <EyeOff size={14} />
                        ) : (
                          <Eye size={14} />
                        )}
                      </button>
                    )}
                  </>
                )}
              </div>

              {/* ACTIONS */}
              <div className="actions">
                {isEditing ? (
                  <>
                    <button
                      className="icon-btn save"
                      disabled={!canViewPassword}
                      title={
                        !canViewPassword
                          ? "You are not allowed to edit this password"
                          : "Save"
                      }
                      onClick={() => {
                        if (!canViewPassword) return;
                        handleSavePassword(u);
                      }}
                    >
                      <Save size={14} />
                    </button>

                    <button
                      className="icon-btn cancel"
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
                      className="icon-btn"
                      disabled={!canViewPassword}
                      title={
                        !canViewPassword
                          ? "You cannot edit password of same role"
                          : "Edit password"
                      }
                      onClick={() => {
                        if (!canViewPassword) return;
                        setEditingUserId(u.id);
                        setEditPassword("");
                      }}
                    >
                      <Edit size={14} />
                    </button>

                    <button
                      className="pill-btn"
                      disabled={isCurrentUser}
                      title={
                        isCurrentUser
                          ? "You cannot disable yourself"
                          : ""
                      }
                      onClick={() => {
                        if (isCurrentUser) return;
                        handleToggleActive(u);
                      }}
                    >
                      {u.isActive ? "Disable" : "Enable"}
                    </button>

                    <button
                      className="pill-btn danger"
                      disabled={isCurrentUser}
                      title={
                        isCurrentUser
                          ? "You cannot delete yourself"
                          : ""
                      }
                      onClick={() => {
                        if (isCurrentUser) return;
                        handleDelete(u);
                      }}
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
        <div className="empty">No users found</div>
      )}
    </div>
  );
}