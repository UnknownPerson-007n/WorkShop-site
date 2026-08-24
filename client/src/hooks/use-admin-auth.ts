import { useEffect, useState } from "react";
import { api } from "@shared/routes";
import { apiRequest } from "@/lib/queryClient";

const TOKEN_KEY = "adminToken";

export function useAdminAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setIsAuthenticated(!!localStorage.getItem(TOKEN_KEY));
    setLoading(false);
  }, []);

  const login = async (password: string) => {
    const res = await fetch(api.admin.login.path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
      credentials: "include",
    });
    const json = await res.json().catch(() => null);
    if (!res.ok) {
      throw new Error(json?.message ?? "Login failed");
    }
    const parsed = api.admin.login.responses[200].parse(json);
    localStorage.setItem(TOKEN_KEY, parsed.token);
    setIsAuthenticated(true);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setIsAuthenticated(false);
  };

  return { isAuthenticated, loading, login, logout };
}
