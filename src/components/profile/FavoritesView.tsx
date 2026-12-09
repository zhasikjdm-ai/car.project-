"use client";

import { RequireRole } from "@/components/auth/RequireRole";
import { CarCard } from "@/components/cars/CarCard";
import { EmptyState } from "@/components/ui/ui";
import { useFavorites } from "@/lib/favorites";
import type { CarEntry } from "@/lib/data";

export function FavoritesView({ cars }: { cars: CarEntry[] }) {
  return (
    <RequireRole>
      {() => <FavoritesList cars={cars} />}
    </RequireRole>
  );
}

function FavoritesList({ cars }: { cars: CarEntry[] }) {
  const { carIds, loading, loadError } = useFavorites();
  const saved = carIds.map((id) => cars.find((car) => `${car.brand.slug}/${car.model.slug}/${car.gen.slug}` === id))
    .filter((car): car is CarEntry => Boolean(car));

  if (loading) return <p role="status" className="rounded-xl border border-line p-6 text-sm text-muted">Загружаем избранное…</p>;
  if (loadError) return <p role="alert" className="rounded-lg bg-red-50 p-4 text-sm text-red-800">{loadError}</p>;
  if (!saved.length) return <EmptyState title="Избранное пока пусто" text="Нажимайте «В избранное» на карточках машин, чтобы сохранить их здесь." />;

  return (
    <>
      <p className="mb-4 text-sm text-muted">Сохранено машин: {saved.length}</p>
      <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {saved.map((car) => <li key={`${car.brand.slug}/${car.model.slug}/${car.gen.slug}`}><CarCard car={car} /></li>)}
      </ul>
    </>
  );
}
