"use client";
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { User } from "@/lib/types";
import { authApi } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  login:  (email: string, password: string) => Promise<void>;
  logout: () => void;
  setUserFromToken: (token: string, user: User) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser]       = useState<User | null>(null);
  const [token, setToken]     = useState<string | null>(null);
  const [isLoading, setLoading] = useState(true);

  // Rehydrate from localStorage on mount
  useEffect(() => {
    const t = localStorage.getItem("naheed_token");
    if (t) {
      setToken(t);
      authApi.me()
        .then(res => setUser(res.data.user))
        .catch(() => { localStorage.removeItem("naheed_token"); })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    const { token: t, user: u } = res.data;
    localStorage.setItem("naheed_token", t);
    setToken(t);
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("naheed_token");
    setToken(null);
    setUser(null);
    window.location.href = "/";
  }, []);

  const setUserFromToken = useCallback((t: string, u: User) => {
    localStorage.setItem("naheed_token", t);
    setToken(t);
    setUser(u);
  }, []);

  return (
    <AuthContext.Provider value={{ user, token, isLoading, login, logout, setUserFromToken }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
