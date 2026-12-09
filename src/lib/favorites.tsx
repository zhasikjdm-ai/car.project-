"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useAuth } from "@/lib/auth";

type ToggleResult = { ok: true } | { ok: false; error: string };
type FavoritesState = {
  carIds: string[];
  pendingIds: string[];
  loading: boolean;
  loadError: string;
  toggle: (carId: string) => Promise<ToggleResult>;
};

const FavoritesContext = createContext<FavoritesState | null>(null);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const { user, ready } = useAuth();
  const [carIds, setCarIds] = useState<string[]>([]);
  const [pendingIds, setPendingIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      setCarIds([]);
      setLoadError("");
      setLoading(false);
      return;
    }

    let active = true;
    setCarIds([]);
    setLoading(true);
    setLoadError("");
    fetch("/api/favorites").then(async (response) => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? "Не удалось загрузить избранное.");
      if (active) setCarIds(Array.isArray(data.carIds) ? data.carIds as string[] : []);
    }).catch((reason: unknown) => {
      if (active) setLoadError(reason instanceof Error ? reason.message : "Не удалось загрузить избранное.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [ready, user?.id]);

  const toggle = useCallback(async (carId: string): Promise<ToggleResult> => {
    if (!user) return { ok: false, error: "Войдите, чтобы сохранять автомобили." };
    const isFavorite = carIds.includes(carId);
    setPendingIds((current) => current.includes(carId) ? current : [...current, carId]);
    try {
      const response = await fetch("/api/favorites", {
        method: isFavorite ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ carId }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) return { ok: false, error: data.error ?? "Не удалось обновить избранное." };
      setCarIds((current) => isFavorite ? current.filter((id) => id !== carId) : [carId, ...current]);
      setLoadError("");
      return { ok: true };
    } catch {
      return { ok: false, error: "Сервер недоступен. Не удалось обновить избранное." };
    } finally {
      setPendingIds((current) => current.filter((id) => id !== carId));
    }
  }, [carIds, user]);

  const value = useMemo(() => ({ carIds, pendingIds, loading, loadError, toggle }), [carIds, pendingIds, loading, loadError, toggle]);
  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites должен использоваться внутри FavoritesProvider");
  return context;
}
