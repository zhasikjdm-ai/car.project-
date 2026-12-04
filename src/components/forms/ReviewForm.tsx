"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Field, FormStatus, inputCls } from "@/components/forms/Field";
import { carTitle, ratingLabels, type CarEntry, type Ratings, type Review } from "@/lib/data";

type Errors = Partial<Record<"car" | "year" | "text" | "pros" | "cons" | "ratings", string>>;

const empty: Ratings = { reliability: 0, comfort: 0, dynamics: 0, economy: 0, service: 0 };
const periods = ["До 6 месяцев", "6–12 месяцев", "1–2 года", "2–3 года", "3–5 лет", "Более 5 лет"];

function RatingInput({
  name,
  label,
  value,
  onChange,
}: {
  name: string;
  label: string;
  value: number;
  onChange: (n: number) => void;
}) {
  return (
    <fieldset className="flex items-center justify-between gap-3 border-b border-line py-2.5">
      <legend className="sr-only">{label}</legend>
      <span aria-hidden="true" className="text-sm">{label}</span>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <label key={n} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              className="peer sr-only"
              aria-label={`${label}: ${n} из 5`}
            />
            <span
              className={`grid h-9 w-9 place-items-center rounded-lg border text-sm font-semibold transition peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-accent ${
                n <= value ? "border-accent bg-accent text-ink" : "border-line bg-white text-muted hover:bg-mist"
              }`}
            >
              {n}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function ReviewForm({
  mode,
  initial,
  defaultCar,
}: {
  mode: "new" | "edit";
  initial?: Review;
  defaultCar?: string;
}) {
  const [cars, setCars] = useState<CarEntry[]>([]);
  const [ratings, setRatings] = useState<Ratings>(initial?.ratings ?? empty);
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [savedStatus, setSavedStatus] = useState<string>("");
  const [carsLoading, setCarsLoading] = useState(true);
  const [text, setText] = useState(initial?.text ?? "");

  useEffect(() => {
    fetch("/api/cars")
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error ?? "Не удалось загрузить каталог.");
        setCars(Array.isArray(data.cars) ? data.cars as CarEntry[] : []);
      })
      .catch((error: unknown) => setServerError(error instanceof Error ? error.message : "Не удалось загрузить каталог из базы."))
      .finally(() => setCarsLoading(false));
  }, []);

  const initialCar = initial ? `${initial.brand}/${initial.model}/${initial.generation}` : (defaultCar ?? "");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const next: Errors = {};
    if (!data.get("car")) next.car = "Выберите автомобиль.";
    const year = Number(data.get("year"));
    if (!year || year < 1990 || year > new Date().getFullYear()) next.year = "Укажите корректный год выпуска.";
    if (String(data.get("pros") ?? "").trim().length < 3) next.pros = "Опишите хотя бы одно достоинство.";
    if (String(data.get("cons") ?? "").trim().length < 3) next.cons = "Опишите хотя бы один недостаток.";
    if (String(data.get("text") ?? "").trim().length < 50) next.text = "Напишите подробнее — не менее 50 символов.";
    if (Object.values(ratings).some((n) => n === 0)) next.ratings = "Поставьте оценку по всем категориям.";
    setErrors(next);
    setDone(false);
    setServerError("");
    if (Object.keys(next).length > 0) return;
    setSubmitting(true);
    const [brand, model, generation] = String(data.get("car")).split("/");
    try {
      const response = await fetch(mode === "edit" && initial ? `/api/reviews/${initial.id}` : "/api/reviews", {
        method: mode === "edit" ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          carId: `${brand}/${model}/${generation}`, year,
          trim: String(data.get("trim") ?? ""), ownership: String(data.get("period") ?? ""),
          mileage: Number(data.get("mileage") ?? 0), yearlyCost: Number(data.get("cost") ?? 0),
          ratings, pros: String(data.get("pros") ?? ""), cons: String(data.get("cons") ?? ""), text,
        }),
      });
      const result = await response.json();
      if (!response.ok) { setServerError(result.error ?? "Не удалось сохранить отзыв."); return; }
      setSavedStatus(typeof result.status === "string" ? result.status : "pending");
      setDone(true);
    } catch {
      setServerError("Сервер недоступен. Попробуйте ещё раз.");
    } finally {
      setSubmitting(false);
    }
  }

  const describe = (key: keyof Errors, hint?: boolean) =>
    errors[key] ? `${key}-error` : hint ? `${key}-hint` : undefined;

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-6">
      <section className="space-y-4 rounded-xl border border-line bg-white p-5" aria-labelledby="f-car">
        <h2 id="f-car" className="font-semibold">Автомобиль</h2>
        <Field id="car" label="Модель и поколение" error={errors.car}>
          <select id="car" name="car" defaultValue={initialCar} disabled={carsLoading || cars.length === 0} className={inputCls} aria-invalid={!!errors.car} aria-describedby={describe("car")}>
            <option value="">Выберите автомобиль</option>
            {cars.map((c) => (
              <option key={`${c.brand.slug}/${c.model.slug}/${c.gen.slug}`} value={`${c.brand.slug}/${c.model.slug}/${c.gen.slug}`}>
                {carTitle(c)}
              </option>
            ))}
          </select>
          {carsLoading && <p className="mt-1 text-xs text-muted" role="status">Загрузка каталога…</p>}
          {!carsLoading && cars.length === 0 && !serverError && <p className="mt-1 text-xs text-muted">В каталоге пока нет автомобилей.</p>}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="year" label="Год выпуска" error={errors.year}>
            <input id="year" name="year" type="number" inputMode="numeric" defaultValue={initial?.year ?? ""} className={inputCls} aria-invalid={!!errors.year} aria-describedby={describe("year")} />
          </Field>
          <Field id="trim" label="Комплектация" hint="Необязательно">
            <input id="trim" name="trim" defaultValue={initial?.trim ?? ""} className={inputCls} aria-describedby="trim-hint" />
          </Field>
          <Field id="period" label="Период владения">
            <select id="period" name="period" defaultValue={initial?.ownership ?? periods[2]} className={inputCls}>
              {periods.map((p) => (
                <option key={p}>{p}</option>
              ))}
              {initial && !periods.includes(initial.ownership) && <option>{initial.ownership}</option>}
            </select>
          </Field>
          <Field id="mileage" label="Пробег, км" hint="Необязательно">
            <input id="mileage" name="mileage" type="number" inputMode="numeric" min={0} defaultValue={initial?.mileage ?? ""} className={inputCls} aria-describedby="mileage-hint" />
          </Field>
          <Field id="cost" label="Расходы на обслуживание, ₸ в год" hint="Необязательно">
            <input id="cost" name="cost" type="number" inputMode="numeric" min={0} defaultValue={initial?.yearlyCost ?? ""} className={inputCls} aria-describedby="cost-hint" />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-line bg-white p-5" aria-labelledby="f-rate">
        <h2 id="f-rate" className="font-semibold">Оценки</h2>
        <p className="mb-2 text-sm text-muted">От 1 (плохо) до 5 (отлично).</p>
        {(Object.keys(ratingLabels) as (keyof Ratings)[]).map((k) => (
          <RatingInput key={k} name={`rating-${k}`} label={ratingLabels[k]} value={ratings[k]} onChange={(n) => setRatings((r) => ({ ...r, [k]: n }))} />
        ))}
        {errors.ratings && <p id="ratings-error" role="alert" className="mt-2 text-xs font-medium text-red-700">{errors.ratings}</p>}
      </section>

      <section className="space-y-4 rounded-xl border border-line bg-white p-5" aria-labelledby="f-text">
        <h2 id="f-text" className="font-semibold">Ваш отзыв</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="pros" label="Достоинства" error={errors.pros}>
            <textarea id="pros" name="pros" rows={3} defaultValue={initial?.pros ?? ""} className={inputCls} aria-invalid={!!errors.pros} aria-describedby={describe("pros")} />
          </Field>
          <Field id="cons" label="Недостатки" error={errors.cons}>
            <textarea id="cons" name="cons" rows={3} defaultValue={initial?.cons ?? ""} className={inputCls} aria-invalid={!!errors.cons} aria-describedby={describe("cons")} />
          </Field>
        </div>
        <Field id="text" label="Подробный отзыв" hint={`Не менее 50 символов. Сейчас: ${text.trim().length}.`} error={errors.text}>
          <textarea
            id="text"
            name="text"
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className={inputCls}
            aria-invalid={!!errors.text}
            aria-describedby={describe("text", true)}
          />
        </Field>
        <p className="text-xs text-muted">
          Критика допустима. Оскорбления, нецензурная лексика, спам и реклама будут скрыты модератором.
        </p>
      </section>

      <div className="flex flex-wrap items-center gap-3" aria-busy={submitting}>
        <button type="submit" disabled={submitting || carsLoading || cars.length === 0} className="rounded-lg bg-accent px-6 py-3 font-semibold text-ink hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-60">
          {submitting ? "Отправка…" : mode === "edit" ? "Сохранить изменения" : "Отправить на модерацию"}
        </button>
        {Object.keys(errors).length > 0 && <FormStatus tone="error">Проверьте выделенные поля.</FormStatus>}
        {serverError && <FormStatus tone="error">{serverError}</FormStatus>}
        {done && (
          <FormStatus tone="success">
            {mode === "edit" && initial?.status === "published" && savedStatus === "pending"
              ? "Изменения сохранены. Отзыв отправлен на повторную модерацию."
              : mode === "edit" ? "Изменения отзыва сохранены." : "Отзыв сохранён и отправлен модератору на проверку."}
          </FormStatus>
        )}
      </div>
    </form>
  );
}
