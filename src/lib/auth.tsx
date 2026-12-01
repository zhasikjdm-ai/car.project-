"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Role } from "@/lib/data";

export interface SessionUser { id: string; name: string; email: string; role: Role; }
export const demoAccounts = [
  { id:"u3", name:"Данияр", email:"daniyar@example.com", password:"user12345", role:"Пользователь" as Role },
  { id:"u4", name:"Мадина", email:"madina@example.com", password:"moder12345", role:"Модератор" as Role },
  { id:"u5", name:"Админ", email:"admin@example.com", password:"admin12345", role:"Администратор" as Role },
];
export const loginRoles: Role[] = ["Пользователь", "Модератор", "Администратор"];
export const canModerate = (role?: Role) => role === "Модератор" || role === "Администратор";
export const isAdmin = (role?: Role) => role === "Администратор";
export const homeFor = (role: Role) => (canModerate(role) ? "/admin" : "/profile");

type Result = { ok: true; user: SessionUser } | { ok: false; error: string };
interface AuthState {
  user: SessionUser | null; ready: boolean;
  login: (email: string, password: string, role: Role) => Promise<Result>;
  register: (name: string, email: string, password: string) => Promise<Result>;
  logout: () => Promise<void>;
}
const AuthContext = createContext<AuthState | null>(null);

async function authRequest(path: string, payload?: object): Promise<Result> {
  try {
    const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload ?? {}) });
    const data = await response.json();
    if (!response.ok) return { ok: false, error: data.error ?? "Не удалось выполнить запрос." };
    return { ok: true, user: data.user };
  } catch { return { ok: false, error: "Сервер недоступен. Попробуйте ещё раз." }; }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    fetch("/api/auth/me").then((r) => r.json()).then((d) => setUser(d.user))
      .catch(() => setUser(null)).finally(() => setReady(true));
  }, []);
  const login = useCallback<AuthState["login"]>(async (email, password, role) => {
    const result = await authRequest("/api/auth/login", { email, password, role });
    if (result.ok && result.user.role !== role) {
      await fetch("/api/auth/logout", { method: "POST" });
      return { ok: false, error: `Этот аккаунт относится к роли «${result.user.role}».` };
    }
    if (result.ok) setUser(result.user);
    return result;
  }, []);
  const register = useCallback<AuthState["register"]>(async (name, email, password) => {
    const result = await authRequest("/api/auth/register", { name, email, password });
    if (result.ok) setUser(result.user);
    return result;
  }, []);
  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => undefined);
    setUser(null);
  }, []);
  const value = useMemo(() => ({ user, ready, login, register, logout }), [user, ready, login, register, logout]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth должен использоваться внутри AuthProvider");
  return ctx;
}
