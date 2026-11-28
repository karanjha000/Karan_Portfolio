import { useState } from "react";
import { Login } from "./Login";
import { Panel } from "./Panel";

const TOKEN_KEY = "admin_token";

export function AdminApp() {
  const [token, setToken] = useState(() => sessionStorage.getItem(TOKEN_KEY) ?? "");

  const handleLogin = (t: string) => {
    sessionStorage.setItem(TOKEN_KEY, t);
    setToken(t);
  };

  const handleLogout = () => {
    sessionStorage.removeItem(TOKEN_KEY);
    setToken("");
  };

  if (!token) return <Login onLogin={handleLogin} />;
  return <Panel token={token} onLogout={handleLogout} />;
}
