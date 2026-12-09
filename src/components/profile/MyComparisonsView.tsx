"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { RequireRole } from "@/components/auth/RequireRole";
import { EmptyState } from "@/components/ui/ui";
import { useAuth } from "@/lib/auth";
import { carTitle, formatDate, type CarEntry } from "@/lib/data";

type SavedComparison = { id: string; name: string; carIds: string[]; createdAt: string };
const idOf = (car: CarEntry) => `${car.brand.slug}/${car.model.slug}/${car.gen.slug}`;

export function MyComparisonsView({ cars }: { cars: CarEntry[] }) {
  const { user, ready } = useAuth();
  const [comparisons, setComparisons] = useState<SavedComparison[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!ready) return;
    if (!user) {
      setComparisons([]);
      setLoading(false);
      return;
    }
    let active = true;
    setComparisons([]);
    setLoading(true);
    setError("");
    fetch("/api/comparisons").then(async (response) => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? "Не удалось загрузить сравнения.");
      if (active) setComparisons(Array.isArray(data.comparisons) ? data.comparisons as SavedComparison[] : []);
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : "Не удалось загрузить сравнения.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [ready, user?.id]);

  async function remove(id: string) {
    const comparison = comparisons.find((item) => item.id === id);
    if (!comparison || !window.confirm(`Удалить сравнение «${comparison.name}»?`)) return;
    setDeletingId(id);
    setError("");
    try {
      const response = await fetch("/api/comparisons", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error ?? "Не удалось удалить сравнение.");
      setComparisons((current) => current.filter((item) => item.id !== id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Сервер недоступен.");
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <RequireRole>
      {() => (
        <section aria-labelledby="saved-comparison-list">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="saved-comparison-list" className="text-xl font-bold">Сохранённые сравнения ({comparisons.length})</h2>
            <Link href="/compare" className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink-2">Создать сравнение</Link>
          </div>
          {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
          {loading ? (
            <p role="status" className="rounded-xl border border-line p-6 text-sm text-muted">Загружаем сравнения…</p>
          ) : comparisons.length ? (
            <ul className="space-y-3">
              {comparisons.map((comparison) => {
                const selectedCars = comparison.carIds.map((id) => cars.find((car) => idOf(car) === id));
                return (
                  <li key={comparison.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-white p-4">
                    <div>
                      <h3 className="font-semibold">{comparison.name}</h3>
                      <p className="mt-1 text-sm text-muted">{comparison.carIds.map((id, index) => selectedCars[index] ? carTitle(selectedCars[index]!) : id.split("/").join(" ")).join(" · ")}</p>
                      <p className="mt-1 text-xs text-muted">Сохранено: {formatDate(String(comparison.createdAt).slice(0, 10))}</p>
                    </div>
                    <div className="flex gap-2">
                      <Link href={`/compare?set=${encodeURIComponent(comparison.id)}`} className="rounded-lg border border-line px-3 py-2 text-sm font-medium hover:bg-mist">Открыть</Link>
                      <button type="button" disabled={deletingId !== null} onClick={() => remove(comparison.id)} className="rounded-lg border border-line px-3 py-2 text-sm font-medium text-red-700 hover:bg-red-50 disabled:opacity-50">{deletingId === comparison.id ? "Удаляем…" : "Удалить"}</button>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState title="Сохранённых сравнений пока нет" text="Выберите машины на странице сравнения и сохраните набор в профиле." />
          )}
        </section>
      )}
    </RequireRole>
  );
}
