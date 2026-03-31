import React, { useState } from "react";
import { loginApi } from "@/api/auth.api";
import { useAuthStore } from "@/store/auth.store";
import { useUIStore } from "@/store/ui.store";
import { useNavigate } from "react-router-dom";
import { User, Lock, LogIn } from "lucide-react";
import { GlobalLoader } from "@/pages/common/GlobalLoader";

export default function LoginPage() {
  const setUser = useAuthStore((s) => s.setUser);
  const navigate = useNavigate();

  const loading = useUIStore((s) => s.loadingCount > 0);
  const serverDown = useUIStore((s) => s.serverDown);
  const showLoading = useUIStore((s) => s.showLoading);
  const hideLoading = useUIStore((s) => s.hideLoading);

  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleLogin() {
    if (!name || !password) {
      setError("Enter username and password");
      return;
    }

    setError("");
    showLoading();

    try {
      const user = await loginApi(name, password);
      setUser(user);
      navigate("/dashboard");
    } catch (e: any) {
      setError(e.response?.data?.error || "Login failed");
    } finally {
      hideLoading();
    }
  }

  return (
    <div
      className="login-page"
      style={{
        height: "100vh",
        width: "100vw",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: `radial-gradient(circle at top, var(--bg-tertiary), var(--bg-primary))`,
        position: "relative",
      }}
    >
      {(loading || serverDown) && <GlobalLoader />}

      <div
        style={{
          width: 380,
          padding: 28,
          background: "var(--bg-secondary)",
          borderRadius: 12,
          boxShadow: "var(--shadow-lg)",
          display: "flex",
          flexDirection: "column",
          gap: 18,
        }}
      >
        <div style={{ textAlign: "center" }}>
          <h2
            style={{
              margin: 0,
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: 0.5,
              color: "var(--text-primary)",
            }}
          >
            POS Login
          </h2>
          <div
            style={{
              marginTop: 6,
              fontSize: 13,
              opacity: 0.6,
              color: "var(--text-secondary)",
            }}
          >
            Sign in to continue
          </div>
        </div>

        <InputField
          icon={<User size={16} />}
          placeholder="Username"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onEnter={handleLogin}
        />

        <InputField
          icon={<Lock size={16} />}
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onEnter={handleLogin}
        />

        {error && (
          <div
            style={{
              background: "var(--accent-danger)",
              color: "var(--text-primary)",
              padding: "8px 10px",
              borderRadius: 6,
              fontSize: 13,
              opacity: 0.9,
            }}
          >
            {error}
          </div>
        )}

        <button
          onClick={handleLogin}
          disabled={loading}
          style={{
            marginTop: 4,
            height: 44,
            borderRadius: 10,
            background: loading ? "var(--bg-tertiary)" : "var(--accent-primary)",
            color: "#fff",
            fontWeight: 600,
            fontSize: 14,
            border: "none",
            cursor: loading ? "default" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            if (!loading) e.currentTarget.style.background = "var(--accent-hover)";
          }}
          onMouseLeave={(e) => {
            if (!loading) e.currentTarget.style.background = "var(--accent-primary)";
          }}
        >
          <LogIn size={16} />
          {loading ? "Signing in…" : "Login"}
        </button>
      </div>
    </div>
  );
}

function InputField({
  icon,
  type = "text",
  placeholder,
  value,
  onChange,
  onEnter,
}: {
  icon: React.ReactNode;
  type?: string;
  placeholder: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onEnter: () => void;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        background: "var(--input-bg)",
        border: "1px solid var(--input-border)",
        borderRadius: 10,
        padding: "10px 12px",
        transition: "border-color 0.2s ease",
      }}
    >
      <span
        style={{
          width: 18,
          height: 18,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          opacity: 0.7,
          color: "var(--text-secondary)",
        }}
      >
        {icon}
      </span>

      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onKeyDown={(e) => {
          if (e.key === "Enter") onEnter();
        }}
        style={{
          flex: 1,
          background: "transparent",
          border: "none",
          outline: "none",
          color: "var(--input-text)",
          fontSize: 14,
        }}
      />
    </div>
  );
}