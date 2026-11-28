import { useState } from "react";

interface Props { onLogin: (token: string) => void; }

export function Login({ onLogin }: Props) {
  const [password, setPassword] = useState("");
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (res.ok && data.token) {
        onLogin(data.token);
      } else {
        setError(data.error ?? "Invalid password");
      }
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="a-center">
      <form className="a-card a-login" onSubmit={handleSubmit}>
        <div className="a-logo">🔐</div>
        <h1 className="a-title">Admin Panel</h1>
        <p className="a-sub">Karan Jha · Portfolio</p>
        <input
          className="a-input"
          type="password"
          placeholder="Enter admin password"
          value={password}
          onChange={e => setPassword(e.target.value)}
          autoFocus
          autoComplete="current-password"
          required
        />
        {error && <p className="a-error">{error}</p>}
        <button className="a-btn a-btn-primary" type="submit" disabled={loading}>
          {loading ? "Verifying…" : "Sign In"}
        </button>
      </form>
    </div>
  );
}
