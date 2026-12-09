"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { carTitle, type Body, type CarEntry, type Drive, type Fuel, type Transmission, type Variant } from "@/lib/data";

type VariantDraft = {
  id: string;
  engine: string;
  volume: string;
  power: string;
  fuel: Fuel;
  transmission: Transmission;
  drive: Drive;
  consumption: string;
  acceleration: string;
  maxSpeed: string;
};

type Draft = {
  brand: string;
  model: string;
  generation: string;
  title: string;
  yearFrom: string;
  yearTo: string;
  body: Body;
  description: string;
  imageUrl: string;
  specs: string;
};

const emptyDraft: Draft = {
  brand: "", model: "", generation: "", title: "", yearFrom: "", yearTo: "", body: "Седан",
  description: "", imageUrl: "", specs: JSON.stringify({ trims: [], problems: [] }, null, 2),
};
const field = "w-full rounded-md border border-line bg-white px-3 py-2 text-sm";
const fuels: Fuel[] = ["Бензин", "Дизель", "Гибрид"];
const transmissions: Transmission[] = ["АКПП", "МКПП", "Вариатор", "Робот"];
const drives: Drive[] = ["Передний", "Задний", "Полный"];

function blankVariant(): VariantDraft {
  return {
    id: `variant-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    engine: "", volume: "", power: "", fuel: "Бензин", transmission: "АКПП", drive: "Передний",
    consumption: "", acceleration: "", maxSpeed: "",
  };
}

function variantToDraft(variant: Variant): VariantDraft {
  return {
    ...variant,
    volume: String(variant.volume),
    power: String(variant.power),
    consumption: String(variant.consumption),
    acceleration: String(variant.acceleration),
    maxSpeed: String(variant.maxSpeed),
  };
}

function specsWithoutVariants(specs: Record<string, unknown> | undefined) {
  if (!specs) return { trims: [], problems: [] };
  const { variants: _variants, ...extra } = specs;
  return extra;
}

function variantToDatabase(variant: VariantDraft): Variant {
  return {
    id: variant.id,
    engine: variant.engine.trim(),
    volume: Number(variant.volume),
    power: Number(variant.power),
    fuel: variant.fuel,
    transmission: variant.transmission,
    drive: variant.drive,
    consumption: Number(variant.consumption),
    acceleration: Number(variant.acceleration),
    maxSpeed: Number(variant.maxSpeed),
  };
}

export function CarAdminForm({ carId }: { carId?: string }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [variants, setVariants] = useState<VariantDraft[]>([]);
  const [loading, setLoading] = useState(Boolean(carId));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!carId) return;
    let active = true;
    fetch("/api/admin/cars").then(async (response) => {
      const data = await response.json();
      if (!response.ok) throw new Error(data.error ?? "Не удалось загрузить автомобиль.");
      const car = (data.cars as CarEntry[] | undefined)?.find((item) => `${item.brand.slug}/${item.model.slug}/${item.gen.slug}` === carId);
      if (!car) throw new Error("Автомобиль не найден.");
      if (active) {
        setDraft({
          brand: car.brand.slug,
          model: car.model.slug,
          generation: car.gen.slug,
          title: carTitle(car),
          yearFrom: String(car.gen.yearFrom),
          yearTo: car.gen.yearTo === null ? "" : String(car.gen.yearTo),
          body: car.gen.body,
          description: car.gen.description,
          imageUrl: car.imageUrl ?? "",
          specs: JSON.stringify(specsWithoutVariants(car.specs), null, 2),
        });
        setVariants(car.gen.variants.map(variantToDraft));
      }
    }).catch((reason: unknown) => {
      if (active) setError(reason instanceof Error ? reason.message : "Не удалось загрузить автомобиль.");
    }).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [carId]);

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function updateVariant<K extends keyof VariantDraft>(index: number, key: K, value: VariantDraft[K]) {
    setVariants((current) => current.map((variant, itemIndex) => itemIndex === index ? { ...variant, [key]: value } : variant));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");

    let specs: Record<string, unknown>;
    try {
      const parsed: unknown = JSON.parse(draft.specs);
      if (!parsed || Array.isArray(parsed) || typeof parsed !== "object") throw new Error();
      specs = parsed as Record<string, unknown>;
    } catch {
      setError("Проверьте JSON комплектаций и неисправностей: нужен объект с полями trims и problems.");
      setBusy(false);
      return;
    }

    if (!variants.length) {
      setError("Добавьте хотя бы одну версию двигателя и заполните для неё объём и разгон до 100 км/ч.");
      setBusy(false);
      return;
    }
    const savedVariants = variants.map(variantToDatabase);
    const invalidVariant = savedVariants.some((variant) =>
      !variant.engine || !Number.isFinite(variant.volume) || variant.volume <= 0 ||
      !Number.isFinite(variant.power) || variant.power <= 0 ||
      !Number.isFinite(variant.consumption) || variant.consumption < 0 ||
      !Number.isFinite(variant.acceleration) || variant.acceleration <= 0 ||
      !Number.isFinite(variant.maxSpeed) || variant.maxSpeed <= 0,
    );
    if (invalidVariant) {
      setError("Заполните название и числовые характеристики каждой версии. Объём, мощность, разгон и скорость должны быть больше нуля.");
      setBusy(false);
      return;
    }

    try {
      const response = await fetch("/api/admin/cars", {
        method: carId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft,
          id: carId,
          yearFrom: Number(draft.yearFrom),
          yearTo: draft.yearTo,
          specs: { ...specs, variants: savedVariants },
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Не удалось сохранить автомобиль.");
      router.push("/admin/cars");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Сервер недоступен.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <p role="status" className="rounded-xl border border-line p-6 text-sm text-muted">Загружаем автомобиль…</p>;

  return (
    <form onSubmit={submit} className="grid gap-5 rounded-xl border border-line bg-white p-5 sm:grid-cols-2">
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800 sm:col-span-2">{error}</p>}
      <label className="text-sm">Slug марки<input required disabled={!!carId} value={draft.brand} onChange={(event) => set("brand", event.target.value)} className={`${field} mt-1`} placeholder="toyota" /></label>
      <label className="text-sm">Slug модели<input required disabled={!!carId} value={draft.model} onChange={(event) => set("model", event.target.value)} className={`${field} mt-1`} placeholder="camry" /></label>
      <label className="text-sm">Slug поколения<input required disabled={!!carId} value={draft.generation} onChange={(event) => set("generation", event.target.value)} className={`${field} mt-1`} placeholder="xv70" /></label>
      <label className="text-sm">Полное название<input required value={draft.title} onChange={(event) => set("title", event.target.value)} className={`${field} mt-1`} /></label>
      <label className="text-sm">Год начала<input required type="number" min={1885} max={2100} value={draft.yearFrom} onChange={(event) => set("yearFrom", event.target.value)} className={`${field} mt-1`} /></label>
      <label className="text-sm">Год окончания<input type="number" min={1885} max={2100} value={draft.yearTo} onChange={(event) => set("yearTo", event.target.value)} className={`${field} mt-1`} placeholder="Пусто — выпускается сейчас" /></label>
      <label className="text-sm">Кузов<select value={draft.body} onChange={(event) => set("body", event.target.value as Body)} className={`${field} mt-1`}>{["Седан", "Хэтчбек", "Кроссовер", "Универсал"].map((body) => <option key={body}>{body}</option>)}</select></label>
      <label className="text-sm">URL изображения<input type="url" value={draft.imageUrl} onChange={(event) => set("imageUrl", event.target.value)} className={`${field} mt-1`} placeholder="https://…" /></label>
      <label className="text-sm sm:col-span-2">Описание<textarea rows={3} value={draft.description} onChange={(event) => set("description", event.target.value)} className={`${field} mt-1`} /></label>

      <section aria-labelledby="engine-versions" className="space-y-4 sm:col-span-2">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="engine-versions" className="font-semibold">Версии двигателя ({variants.length})</h2>
            <p className="mt-1 text-xs text-muted">Объём, коробка и разгон до 100 км/ч сохраняются в базе и участвуют в фильтрах.</p>
          </div>
          <button type="button" onClick={() => setVariants((current) => [...current, blankVariant()])} className="rounded-lg border border-line px-3 py-2 text-sm font-semibold hover:bg-mist">+ Добавить версию</button>
        </div>
        {variants.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line p-5 text-sm text-muted">Добавьте хотя бы одну версию двигателя.</p>
        ) : (
          <ul className="space-y-4">
            {variants.map((variant, index) => (
              <li key={variant.id}>
                <fieldset className="grid gap-3 rounded-xl border border-line bg-mist/50 p-4 sm:grid-cols-2 lg:grid-cols-3">
                  <legend className="px-1 text-sm font-semibold">Версия {index + 1}</legend>
                  <label className="text-sm sm:col-span-2 lg:col-span-3">Название версии<input required value={variant.engine} onChange={(event) => updateVariant(index, "engine", event.target.value)} className={`${field} mt-1`} placeholder="2.0 л, 150 л.с." /></label>
                  <label className="text-sm">Объём, л<input required type="number" min={0.1} step={0.1} value={variant.volume} onChange={(event) => updateVariant(index, "volume", event.target.value)} className={`${field} mt-1`} /></label>
                  <label className="text-sm">Мощность, л.с.<input required type="number" min={1} step={1} value={variant.power} onChange={(event) => updateVariant(index, "power", event.target.value)} className={`${field} mt-1`} /></label>
                  <label className="text-sm">Топливо<select value={variant.fuel} onChange={(event) => updateVariant(index, "fuel", event.target.value as Fuel)} className={`${field} mt-1`}>{fuels.map((item) => <option key={item}>{item}</option>)}</select></label>
                  <label className="text-sm">Коробка передач<select value={variant.transmission} onChange={(event) => updateVariant(index, "transmission", event.target.value as Transmission)} className={`${field} mt-1`}>{transmissions.map((item) => <option key={item}>{item}</option>)}</select></label>
                  <label className="text-sm">Привод<select value={variant.drive} onChange={(event) => updateVariant(index, "drive", event.target.value as Drive)} className={`${field} mt-1`}>{drives.map((item) => <option key={item}>{item}</option>)}</select></label>
                  <label className="text-sm">Расход, л/100 км<input required type="number" min={0} step={0.1} value={variant.consumption} onChange={(event) => updateVariant(index, "consumption", event.target.value)} className={`${field} mt-1`} /></label>
                  <label className="text-sm">Разгон 0–100, с<input required type="number" min={0.1} step={0.1} value={variant.acceleration} onChange={(event) => updateVariant(index, "acceleration", event.target.value)} className={`${field} mt-1`} /></label>
                  <label className="text-sm">Макс. скорость, км/ч<input required type="number" min={1} step={1} value={variant.maxSpeed} onChange={(event) => updateVariant(index, "maxSpeed", event.target.value)} className={`${field} mt-1`} /></label>
                  <div className="sm:col-span-2 lg:col-span-3">
                    <button type="button" onClick={() => setVariants((current) => current.filter((_, itemIndex) => itemIndex !== index))} className="text-sm font-medium text-red-700 hover:underline">Удалить версию</button>
                  </div>
                </fieldset>
              </li>
            ))}
          </ul>
        )}
      </section>

      <label className="text-sm sm:col-span-2">Комплектации и неисправности (JSON)<textarea rows={10} value={draft.specs} onChange={(event) => set("specs", event.target.value)} className={`${field} mt-1 font-mono text-xs`} /><span className="mt-1 block text-xs text-muted">Оставьте объектом JSON; по умолчанию там пустые массивы `trims` и `problems`.</span></label>
      <div className="flex flex-wrap gap-2 sm:col-span-2">
        <button type="submit" disabled={busy} className="rounded-lg bg-ink px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Сохраняем…" : "Сохранить автомобиль"}</button>
        <Link href="/admin/cars" className="rounded-lg border border-line px-4 py-2.5 text-sm font-medium hover:bg-mist">Отмена</Link>
      </div>
    </form>
  );
}
