"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { CarCard } from "@/components/cars/CarCard";
import { EmptyState } from "@/components/ui/ui";
import { allCars, ratingFor, type Body, type Drive, type Fuel, type Transmission } from "@/lib/data";

const CURRENT_YEAR = new Date().getFullYear();
const bodies: Body[] = ["Седан", "Хэтчбек", "Кроссовер", "Универсал"];
const fuels: Fuel[] = ["Бензин", "Дизель", "Гибрид"];
const transmissions: Transmission[] = ["АКПП", "МКПП", "Вариатор", "Робот"];
const drives: Drive[] = ["Передний", "Задний", "Полный"];

type Sort = "rating" | "name" | "year";

const selectCls = "w-full rounded-lg border border-line bg-white px-3 py-2 text-sm";

export function Catalog() {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [year, setYear] = useState("");
  const [body, setBody] = useState("");
  const [fuel, setFuel] = useState("");
  const [transmission, setTransmission] = useState("");
  const [drive, setDrive] = useState("");
  const [sort, setSort] = useState<Sort>("rating");

  const cars = useMemo(() => allCars(), []);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const y = year ? Number(year) : null;
    const list = cars.filter(({ brand, model, gen }) => {
      const hay = `${brand.name} ${model.name} ${gen.name}`.toLowerCase();
      if (needle && !needle.split(/\s+/).every((w) => hay.includes(w))) return false;
      if (y !== null && !(y >= gen.yearFrom && y <= (gen.yearTo ?? CURRENT_YEAR))) return false;
      if (body && gen.body !== body) return false;
      if (fuel && !gen.variants.some((v) => v.fuel === fuel)) return false;
      if (transmission && !gen.variants.some((v) => v.transmission === transmission)) return false;
      if (drive && !gen.variants.some((v) => v.drive === drive)) return false;
      return true;
    });
    const score = (c: (typeof cars)[number]) => ratingFor(c.brand.slug, c.model.slug, c.gen.slug)?.overall ?? 0;
    return [...list].sort((a, b) => {
      if (sort === "name") return `${a.brand.name} ${a.model.name}`.localeCompare(`${b.brand.name} ${b.model.name}`, "ru");
      if (sort === "year") return b.gen.yearFrom - a.gen.yearFrom;
      return score(b) - score(a);
    });
  }, [cars, q, year, body, fuel, transmission, drive, sort]);

  const active = [year, body, fuel, transmission, drive].filter(Boolean).length + (q ? 1 : 0);

  function reset() {
    setQ("");
    setYear("");
    setBody("");
    setFuel("");
    setTransmission("");
    setDrive("");
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[18rem_1fr]">
      <aside aria-label="Поиск и фильтры">
        <form
          role="search"
          onSubmit={(e) => e.preventDefault()}
          className="space-y-4 rounded-xl border border-line bg-white p-4 lg:sticky lg:top-20"
        >
          <div>
            <label htmlFor="q" className="mb-1 block text-sm font-semibold">
              Поиск
            </label>
            <input
              id="q"
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Марка, модель, поколение"
              className={selectCls}
            />
          </div>

          <details open>
            <summary className="cursor-pointer text-sm font-semibold lg:cursor-default">Фильтры</summary>
            <div className="mt-3 space-y-4">
              <div>
                <label htmlFor="year" className="mb-1 block text-sm">Год выпуска</label>
                <input
                  id="year"
                  type="number"
                  inputMode="numeric"
                  min={2000}
                  max={CURRENT_YEAR}
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  placeholder={`например, ${CURRENT_YEAR - 3}`}
                  className={selectCls}
                />
              </div>
              <Select id="body" label="Тип кузова" value={body} onChange={setBody} options={bodies} />
              <Select id="fuel" label="Двигатель (топливо)" value={fuel} onChange={setFuel} options={fuels} />
              <Select id="trans" label="Коробка передач" value={transmission} onChange={setTransmission} options={transmissions} />
              <Select id="drive" label="Привод" value={drive} onChange={setDrive} options={drives} />
            </div>
          </details>

          <button
            type="button"
            onClick={reset}
            disabled={active === 0}
            className="w-full rounded-lg border border-line px-3 py-2 text-sm font-medium hover:bg-mist disabled:opacity-50"
          >
            Сбросить{active > 0 ? ` (${active})` : ""}
          </button>
        </form>
      </aside>

      <section aria-labelledby="results-title">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="results-title" className="text-lg font-semibold" aria-live="polite">
            Найдено: {results.length}
          </h2>
          <div className="flex items-center gap-2 text-sm">
            <label htmlFor="sort">Сортировка</label>
            <select id="sort" value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="rounded-lg border border-line bg-white px-3 py-2">
              <option value="rating">По оценке</option>
              <option value="name">По названию</option>
              <option value="year">По году выпуска</option>
            </select>
          </div>
        </div>

        {results.length === 0 ? (
          <EmptyState title="Ничего не найдено" text="Измените запрос или сбросьте фильтры." />
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {results.map((c) => (
              <li key={`${c.brand.slug}/${c.model.slug}/${c.gen.slug}`}>
                <CarCard car={c} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function Select({
  id,
  label,
  value,
  onChange,
  options,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block text-sm">
        {label}
      </label>
      <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={selectCls}>
        <option value="">Любой</option>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </div>
  );
}
