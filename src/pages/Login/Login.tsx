import React, { useState } from "react";
import { loginApi } from "@/api/auth.api";
import { useAuthStore } from "@/store/auth.store";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const setUser = useAuthStore((s) => s.setUser);
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleLogin() {
    try {
      const user = await loginApi(name, password);
      setUser(user);
      navigate("/dashboard");
    } catch (e: any) {
      setError(e.response?.data?.error || "Login failed");
    }
  }

  return (
    <div
      style={{
        height: "100vh",
        width: "100vw",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0f0f0f",
      }}
    >
      <div
        style={{
          width: 360,
          padding: 24,
          background: "#1a1a1a",
          borderRadius: 8,
        }}
      >
        <h2 style={{ marginBottom: 16 }}>POS Login</h2>

        <input
          placeholder="Username"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ width: "100%", marginBottom: 12 }}
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{ width: "100%", marginBottom: 12 }}
        />

        {error && (
          <p style={{ color: "red", marginBottom: 8 }}>
            {error}
          </p>
        )}

        <button style={{ width: "100%" }} onClick={handleLogin}>
          Login
        </button>
      </div>
    </div>
  );
}