import * as React from "react";
import { api } from "@/lib/api";

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

const DEFAULT_MOCK_USER: AuthUser = {
  id: "cmuzzz6rl0000ghetcqcq56eg",
  name: "Admin",
  email: "admin@boutique.local",
  role: "ADMIN",
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(() => {
    const raw = localStorage.getItem("auth_user");
    return raw ? JSON.parse(raw) : DEFAULT_MOCK_USER;
  });
  const [loading, setLoading] = React.useState(false);

  React.useEffect(() => {
    const token = localStorage.getItem("auth_token");
    if (!token) return;
    api
      .get("/auth/me")
      .then((res) => {
        setUser(res.data);
        localStorage.setItem("auth_user", JSON.stringify(res.data));
      })
      .catch(() => {
        // Keep default mock user active
        setUser(DEFAULT_MOCK_USER);
      });
  }, []);

  const login = React.useCallback(async (email: string, password: string) => {
    const res = await api.post("/auth/login", { email, password });
    localStorage.setItem("auth_token", res.data.token);
    localStorage.setItem("auth_user", JSON.stringify(res.data.user));
    setUser(res.data.user);
  }, []);

  const logout = React.useCallback(() => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    setUser(null);
    window.location.href = "/login";
  }, []);

  return <AuthContext.Provider value={{ user, loading, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
