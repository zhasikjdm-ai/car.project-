"use client";

import Link from "next/link";
import { useState } from "react";
import { CarImage } from "@/components/ui/CarImage";
import { CarPhotoCredit } from "@/components/ui/CarPhotoCredit";
import { EmptyState, pluralReviews } from "@/components/ui/ui";
import {
  bestVariant,
  carTitle,
  genHref,
  ratingLabels,
  yearsLabel,
  type CarEntry,
  type Ratings,
} from "@/lib/data";
import { MIN_RELIABILITY_REVIEWS, reliabilityScore } from "@/lib/reliability";

const SLOTS = 3;
const keyOf = (c: CarEntry) => `${c.brand.slug}/${c.model.slug}/${c.gen.slug}`;

export function Compare({ cars }: { cars: CarEntry[] }) {
  const [picked, setPicked] = useState<string[]>(["", "", ""].slice(0, SLOTS));

  const chosen = picked
    .map((k) => cars.find((c) => keyOf(c) === k))
    .filter((c): c is CarEntry => Boolean(c));

  function setSlot(i: number, value: string) {
    setPicked((p) => p.map((x, idx) => (idx === i ? value : x)));
  }

  const rows: { label: string; get: (c: CarEntry) => string }[] = [
    { label: "Кузов", get: (c) => c.gen.body },
    { label: "Годы выпуска", get: (c) => yearsLabel(c.gen) },
    { label: "Страна", get: (c) => c.brand.country },
    { label: "Мощность (макс.)", get: (c) => { const v = bestVariant(c.gen); return v ? `${v.power} л.с.` : "—"; } },
    { label: "Двигатель (макс.)", get: (c) => bestVariant(c.gen)?.engine ?? "—" },
    { label: "Топливо", get: (c) => bestVariant(c.gen)?.fuel ?? "—" },
    { label: "Коробка", get: (c) => bestVariant(c.gen)?.transmission ?? "—" },
    { label: "Привод", get: (c) => bestVariant(c.gen)?.drive ?? "—" },
    { label: "Расход, л/100 км", get: (c) => bestVariant(c.gen)?.consumption.toFixed(1) ?? "—" },
    { label: "Разгон 0–100, с", get: (c) => bestVariant(c.gen)?.acceleration.toFixed(1) ?? "—" },
    { label: "Макс. скорость, км/ч", get: (c) => { const v = bestVariant(c.gen); return v ? String(v.maxSpeed) : "—"; } },
    { label: "Комплектаций", get: (c) => String(c.gen.trims.length) },
    {
      label: "Надёжность",
      get: (c) => {
        const r = c.rating;
        if (!r || r.count === 0) return "нет опубликованных отзывов";
        const score = reliabilityScore(r);
        return score === null
          ? `нужно ещё ${MIN_RELIABILITY_REVIEWS - r.count} ${MIN_RELIABILITY_REVIEWS - r.count === 1 ? "отзыв" : "отзыва"}`
          : `${score.toFixed(1)} (${r.count} ${pluralReviews(r.count)})`;
      },
    },
    ...(Object.keys(ratingLabels) as (keyof Ratings)[]).map((k) => ({
      label: ratingLabels[k],
      get: (c: CarEntry) => {
        const r = c.rating;
        return reliabilityScore(r) !== null ? r!.categories[k].toFixed(1) : "—";
      },
    })),
  ];

  return (
    <div>
      <form onSubmit={(e) => e.preventDefault()} className="grid gap-4 sm:grid-cols-3" aria-label="Выбор автомобилей для сравнения">
        {picked.map((value, i) => (
          <div key={i}>
            <label htmlFor={`slot-${i}`} className="mb-1 block text-sm font-semibold">
              Автомобиль {i + 1}
            </label>
            <select
              id={`slot-${i}`}
              value={value}
              onChange={(e) => setSlot(i, e.target.value)}
              className="w-full rounded-lg border border-line bg-white px-3 py-2.5 text-sm"
            >
              <option value="">Не выбран</option>
              {cars.map((c) => (
                <option key={keyOf(c)} value={keyOf(c)} disabled={picked.includes(keyOf(c)) && value !== keyOf(c)}>
                  {carTitle(c)}
                </option>
              ))}
            </select>
          </div>
        ))}
      </form>

      <div className="mt-8" aria-live="polite">
        {chosen.length < 2 ? (
          <EmptyState title="Выберите минимум два автомобиля" text="Таблица сравнения появится после выбора." />
        ) : (
          <div className="overflow-x-auto rounded-xl border border-line">
            <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
              <caption className="sr-only">Сравнение характеристик выбранных автомобилей</caption>
              <thead>
                <tr className="bg-mist align-bottom">
                  <th scope="col" className="w-44 px-4 py-4 text-muted">Параметр</th>
                  {chosen.map((c) => (
                    <th key={keyOf(c)} scope="col" className="px-4 py-4">
                      <div className="mb-2 aspect-[16/9] w-full max-w-[11rem] overflow-hidden rounded-lg">
                        <CarImage body={c.gen.body} hue={c.brand.hue} imageKey={`${c.brand.slug}/${c.model.slug}/${c.gen.slug}`} imageUrl={c.imageUrl} />
                      </div>
                      <div className="mb-1 -ml-2"><CarPhotoCredit imageKey={`${c.brand.slug}/${c.model.slug}/${c.gen.slug}`} imageUrl={c.imageUrl} /></div>
                      <Link href={genHref(c.brand.slug, c.model.slug, c.gen.slug)} className="font-semibold hover:underline">
                        {carTitle(c)}
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} className="border-t border-line">
                    <th scope="row" className="px-4 py-3 font-medium text-ink-3">{row.label}</th>
                    {chosen.map((c) => (
                      <td key={keyOf(c)} className="px-4 py-3">{row.get(c)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-3 text-xs text-muted">
          Для каждого поколения показана версия с максимальной мощностью. Оценки рассчитаны по опубликованным отзывам; рейтинг доступен после {MIN_RELIABILITY_REVIEWS} отзывов.
        </p>
      </div>
    </div>
  );
}
