"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { carTitle, genHref, yearsLabel, type CarEntry } from "@/lib/data";

const idOf = (car: CarEntry) => `${car.brand.slug}/${car.model.slug}/${car.gen.slug}`;

export function CarsAdminSection() {
  const [cars, setCars] = useState<CarEntry[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function loadCars() {
    const response = await fetch("/api/admin/cars");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? "Не удалось загрузить каталог.");
    setCars(Array.isArray(data.cars) ? data.cars as CarEntry[] : []);
  }

  useEffect(() => {
    loadCars().catch((reason: unknown) => setError(reason instanceof Error ? reason.message : "Не удалось загрузить каталог."))
      .finally(() => setLoading(false));
  }, []);

  async function remove(car: CarEntry) {
    const id = idOf(car);
    if (!window.confirm(`Удалить ${carTitle(car)}?`)) return;
    setError("");
    setBusyId(id);
    try {
      const response = await fetch("/api/admin/cars", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Не удалось удалить автомобиль.");
      setCars((list) => list.filter((item) => idOf(item) !== id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Сервер недоступен.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section aria-labelledby="admin-cars-title">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="admin-cars-title" className="text-xl font-bold">Справочник автомобилей</h2>
          <p className="mt-1 text-sm text-muted">Каждое поколение открывается на отдельной странице редактирования.</p>
        </div>
        <Link href="/admin/cars/new" className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white hover:bg-ink-2">Добавить автомобиль</Link>
      </div>
      {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      <div className="overflow-x-auto rounded-xl border border-line bg-white">
        <table className="w-full min-w-[42rem] border-collapse text-left text-sm">
          <caption className="sr-only">Автомобили в справочнике</caption>
          <thead className="bg-mist"><tr><th scope="col" className="px-3 py-3">Автомобиль</th><th scope="col" className="px-3 py-3">Годы</th><th scope="col" className="px-3 py-3">Версий</th><th scope="col" className="px-3 py-3">Действия</th></tr></thead>
          <tbody>
            {loading && <tr><td colSpan={4} className="px-3 py-8 text-center text-muted" role="status">Загружаем автомобили…</td></tr>}
            {!loading && cars.map((car) => (
              <tr key={idOf(car)} className="border-t border-line">
                <th scope="row" className="px-3 py-3 font-medium">{carTitle(car)}</th>
                <td className="px-3 py-3">{yearsLabel(car.gen)}</td>
                <td className="px-3 py-3">{car.gen.variants.length}</td>
                <td className="px-3 py-3">
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/admin/cars/${idOf(car)}`} className="rounded-md border border-line px-2.5 py-1 text-xs font-medium hover:bg-mist">Открыть</Link>
                    <Link href={genHref(car.brand.slug, car.model.slug, car.gen.slug)} className="rounded-md border border-line px-2.5 py-1 text-xs font-medium hover:bg-mist">Страница сайта</Link>
                    <button type="button" disabled={busyId !== null} className="rounded-md border border-line px-2.5 py-1 text-xs text-red-700 disabled:opacity-50" onClick={() => remove(car)}>{busyId === idOf(car) ? "Удаление…" : "Удалить"}</button>
                  </div>
                </td>
              </tr>
            ))}
            {!loading && cars.length === 0 && <tr><td colSpan={4} className="px-3 py-8 text-center text-muted">Автомобилей пока нет.</td></tr>}
          </tbody>
        </table>
      </div>
    </section>
  );
}
