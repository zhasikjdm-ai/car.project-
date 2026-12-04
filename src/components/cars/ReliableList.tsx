"use client";

import { useMemo, useState } from "react";
import { CarCard } from "@/components/cars/CarCard";
import { EmptyState } from "@/components/ui/ui";
import { type CarEntry, type Fuel, type Transmission } from "@/lib/data";
import { MIN_RELIABILITY_REVIEWS, reliabilityScore } from "@/lib/reliability";

const fuels: Fuel[] = ["Бензин", "Дизель", "Гибрид"];
const transmissions: Transmission[] = ["АКПП", "МКПП", "Вариатор", "Робот"];
const input = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm";

type Sort = "rating" | "count";

export function ReliableList({ cars }: { cars: CarEntry[] }) {
  const [brand, setBrand] = useState("");
  const [year, setYear] = useState("");
  const [fuel, setFuel] = useState("");
  const [transmission, setTransmission] = useState("");
  const [sort, setSort] = useState<Sort>("rating");

  const brands = useMemo(() => [...new Map(cars.map((car) => [car.brand.slug, car.brand.name] as const)).entries()], [cars]);
  const results = useMemo(() => {
    const selectedYear = Number(year);
    const filtered = cars.filter(({ brand: b, gen }) => {
      if (brand && b.slug !== brand) return false;
      if (year && (!Number.isInteger(selectedYear) || selectedYear < gen.yearFrom || selectedYear > (gen.yearTo ?? new Date().getFullYear()))) return false;
      if (fuel && !gen.variants.some((variant) => variant.fuel === fuel)) return false;
      if (transmission && !gen.variants.some((variant) => variant.transmission === transmission)) return false;
      return true;
    });
    return filtered.sort((a, b) => {
      const aRating = reliabilityScore(a.rating) ?? -1;
      const bRating = reliabilityScore(b.rating) ?? -1;
      if (sort === "count") return (b.rating?.count ?? 0) - (a.rating?.count ?? 0) || bRating - aRating;
      return bRating - aRating || (b.rating?.count ?? 0) - (a.rating?.count ?? 0);
    });
  }, [cars, brand, year, fuel, transmission, sort]);

  const activeFilters = Boolean(brand || year || fuel || transmission);

  return (
    <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
      <aside aria-label="Фильтры надёжных автомобилей" className="h-fit space-y-4 rounded-xl border border-line bg-white p-4 lg:sticky lg:top-20">
        <h2 className="font-semibold">Фильтры</h2>
        <div>
          <label htmlFor="reliable-brand" className="mb-1 block text-sm">Марка</label>
          <select id="reliable-brand" value={brand} onChange={(event) => setBrand(event.target.value)} className={input}>
            <option value="">Все марки</option>
            {brands.map(([slug, name]) => <option key={slug} value={slug}>{name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="reliable-year" className="mb-1 block text-sm">Год выпуска</label>
          <input id="reliable-year" type="number" inputMode="numeric" min={1885} max={new Date().getFullYear()} value={year} onChange={(event) => setYear(event.target.value)} placeholder="Например, 2022" className={input} />
        </div>
        <div>
          <label htmlFor="reliable-fuel" className="mb-1 block text-sm">Топливо</label>
          <select id="reliable-fuel" value={fuel} onChange={(event) => setFuel(event.target.value)} className={input}>
            <option value="">Любое</option>
            {fuels.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="reliable-transmission" className="mb-1 block text-sm">Коробка передач</label>
          <select id="reliable-transmission" value={transmission} onChange={(event) => setTransmission(event.target.value)} className={input}>
            <option value="">Любая</option>
            {transmissions.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div>
        <button type="button" disabled={!activeFilters} onClick={() => { setBrand(""); setYear(""); setFuel(""); setTransmission(""); }} className="w-full rounded-lg border border-line px-3 py-2 text-sm font-medium hover:bg-mist disabled:opacity-50">
          Сбросить фильтры
        </button>
        <p className="border-t border-line pt-3 text-xs text-muted">
          Рейтинг надёжности показывается от {MIN_RELIABILITY_REVIEWS} опубликованных отзывов. Средняя оценка рассчитывается по критерию «Надёжность».
        </p>
      </aside>

      <section aria-labelledby="reliable-results">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="reliable-results" className="text-lg font-semibold" aria-live="polite">Автомобилей: {results.length}</h2>
          <div className="flex items-center gap-2 text-sm">
            <label htmlFor="reliable-sort">Сортировка</label>
            <select id="reliable-sort" value={sort} onChange={(event) => setSort(event.target.value as Sort)} className="rounded-lg border border-line bg-white px-3 py-2">
              <option value="rating">По оценке надёжности</option>
              <option value="count">По числу отзывов</option>
            </select>
          </div>
        </div>
        {results.length ? (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((car) => <li key={`${car.brand.slug}/${car.model.slug}/${car.gen.slug}`}><CarCard car={car} /></li>)}
          </ul>
        ) : (
          <EmptyState title="Подходящих автомобилей пока нет" text="Измените фильтры или сбросьте их, чтобы посмотреть весь каталог." />
        )}
      </section>
    </div>
  );
}
