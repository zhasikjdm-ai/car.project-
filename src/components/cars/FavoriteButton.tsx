"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { useFavorites } from "@/lib/favorites";

export function FavoriteButton({ carId }: { carId: string }) {
  const pathname = usePathname();
  const { user, ready } = useAuth();
  const { carIds, pendingIds, toggle } = useFavorites();
  const [error, setError] = useState("");
  const isFavorite = carIds.includes(carId);
  const pending = pendingIds.includes(carId);
  const style = "rounded-lg border border-line bg-white/95 px-3 py-2 text-xs font-semibold text-ink shadow-sm hover:bg-white";

  if (!ready) {
    return <button type="button" disabled className={`${style} opacity-70`} aria-label="Загрузка избранного">☆</button>;
  }
  if (!user) {
    return (
      <Link href={`/login?next=${encodeURIComponent(pathname)}`} className={style} aria-label="Войдите, чтобы добавить в избранное" title="Войдите, чтобы добавить в избранное">
        ☆ В избранное
      </Link>
    );
  }

  async function onToggle() {
    setError("");
    const result = await toggle(carId);
    if (!result.ok) setError(result.error);
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        disabled={pending}
        aria-pressed={isFavorite}
        onClick={onToggle}
        className={`${style} disabled:opacity-60`}
      >
        {pending ? "Сохраняем…" : isFavorite ? "★ В избранном" : "☆ В избранное"}
      </button>
      {error && <span role="alert" className="max-w-48 rounded bg-red-50 px-2 py-1 text-right text-[11px] text-red-800">{error}</span>}
    </div>
  );
}
