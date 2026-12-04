"use client";

import { useEffect, useState, type FormEvent } from "react";
import { carTitle, yearsLabel, type Body, type CarEntry } from "@/lib/data";

type Draft = {
  brand: string; model: string; generation: string; title: string; yearFrom: string; yearTo: string;
  body: Body; description: string; imageUrl: string; specs: string;
};

const emptyDraft: Draft = {
  brand: "", model: "", generation: "", title: "", yearFrom: "", yearTo: "", body: "Седан",
  description: "", imageUrl: "", specs: JSON.stringify({ variants: [], trims: [], problems: [], sources: [] }, null, 2),
};
const field = "w-full rounded-md border border-line bg-white px-3 py-2 text-sm";

export function CarsAdminSection() {
  const [cars, setCars] = useState<CarEntry[]>([]);
  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);

  async function loadCars() {
    const response = await fetch("/api/admin/cars");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? "Не удалось загрузить каталог.");
    setCars(Array.isArray(data.cars) ? data.cars as CarEntry[] : []);
  }

  useEffect(() => { loadCars().catch((reason) => setError(reason.message)).finally(() => setLoading(false)); }, []);

  function edit(car: CarEntry) {
    setEditingId(`${car.brand.slug}/${car.model.slug}/${car.gen.slug}`);
    setDraft({
      brand: car.brand.slug, model: car.model.slug, generation: car.gen.slug,
      title: carTitle(car), yearFrom: String(car.gen.yearFrom), yearTo: car.gen.yearTo === null ? "" : String(car.gen.yearTo),
      body: car.gen.body, description: car.gen.description, imageUrl: car.imageUrl ?? "",
      specs: JSON.stringify(car.specs ?? { variants: car.gen.variants, trims: car.gen.trims, problems: car.gen.problems }, null, 2),
    });
    setFormOpen(true);
    setError("");
    setNotice("");
  }

  function startNew() {
    setEditingId(null);
    setDraft(emptyDraft);
    setFormOpen(true);
    setError("");
    setNotice("");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    let specs: Record<string, unknown>;
    try {
      specs = JSON.parse(draft.specs) as Record<string, unknown>;
      if (!specs || Array.isArray(specs) || typeof specs !== "object") throw new Error("JSON должен быть объектом.");
    } catch {
      setError("Проверьте JSON характеристик.");
      setBusy(false);
      return;
    }
    const payload = {
      ...draft,
      id: editingId,
      yearFrom: Number(draft.yearFrom),
      yearTo: draft.yearTo,
      specs,
    };
    try {
      const response = await fetch("/api/admin/cars", {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Не удалось сохранить автомобиль.");
      await loadCars();
      setFormOpen(false);
      setEditingId(null);
      setDraft(emptyDraft);
      setNotice(editingId ? "Изменения автомобиля сохранены." : "Автомобиль добавлен.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Сервер недоступен.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(car: CarEntry) {
    const id = `${car.brand.slug}/${car.model.slug}/${car.gen.slug}`;
    if (!window.confirm(`Удалить ${carTitle(car)}?`)) return;
    setError("");
    setNotice("");
    setBusy(true);
    try {
      const response = await fetch("/api/admin/cars", {
        method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Не удалось удалить автомобиль.");
      await loadCars();
      setNotice("Автомобиль удалён.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Сервер недоступен.");
    } finally {
      setBusy(false);
    }
  }

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  return (
    <section aria-labelledby="adm-cars">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="adm-cars" className="text-lg font-bold">Автомобили ({cars.length})</h2>
        <button type="button" className="rounded-md bg-ink px-3 py-2 text-sm font-semibold text-white" onClick={startNew}>+ Добавить</button>
      </div>
      {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mb-3 rounded-lg bg-green-50 p-3 text-sm text-green-900">{notice}</p>}
      {formOpen && (
        <form onSubmit={submit} className="mb-5 grid gap-3 rounded-xl border border-line bg-mist p-4 sm:grid-cols-2">
          <label className="text-sm">Slug марки<input required disabled={!!editingId} value={draft.brand} onChange={(e) => set("brand", e.target.value)} className={`${field} mt-1`} placeholder="toyota" /></label>
          <label className="text-sm">Slug модели<input required disabled={!!editingId} value={draft.model} onChange={(e) => set("model", e.target.value)} className={`${field} mt-1`} placeholder="camry" /></label>
          <label className="text-sm">Slug поколения<input required disabled={!!editingId} value={draft.generation} onChange={(e) => set("generation", e.target.value)} className={`${field} mt-1`} placeholder="xv70" /></label>
          <label className="text-sm">Полное название<input required value={draft.title} onChange={(e) => set("title", e.target.value)} className={`${field} mt-1`} /></label>
          <label className="text-sm">Год начала<input required type="number" value={draft.yearFrom} onChange={(e) => set("yearFrom", e.target.value)} className={`${field} mt-1`} /></label>
          <label className="text-sm">Год окончания<input type="number" value={draft.yearTo} onChange={(e) => set("yearTo", e.target.value)} className={`${field} mt-1`} placeholder="Пусто — выпускается сейчас" /></label>
          <label className="text-sm">Кузов<select value={draft.body} onChange={(e) => set("body", e.target.value as Body)} className={`${field} mt-1`}>{["Седан", "Хэтчбек", "Кроссовер", "Универсал"].map((body) => <option key={body}>{body}</option>)}</select></label>
          <label className="text-sm">URL изображения<input value={draft.imageUrl} onChange={(e) => set("imageUrl", e.target.value)} className={`${field} mt-1`} /></label>
          <label className="text-sm sm:col-span-2">Описание<textarea rows={3} value={draft.description} onChange={(e) => set("description", e.target.value)} className={`${field} mt-1`} /></label>
          <label className="text-sm sm:col-span-2">Характеристики, комплектации и проблемы (JSON)<textarea required rows={10} value={draft.specs} onChange={(e) => set("specs", e.target.value)} className={`${field} mt-1 font-mono text-xs`} /><span className="mt-1 block text-xs text-muted">Ссылки необязательны: машину можно сохранить с пустым массивом `sources` и без поля `source` у неисправностей.</span></label>
          <div className="flex gap-2 sm:col-span-2"><button disabled={busy} className="rounded-md bg-ink px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? "Сохраняем…" : "Сохранить"}</button><button type="button" disabled={busy} className="rounded-md border border-line px-4 py-2 text-sm disabled:opacity-50" onClick={() => setFormOpen(false)}>Отмена</button></div>
        </form>
      )}
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
          <thead className="bg-mist"><tr><th className="px-3 py-3">Автомобиль</th><th className="px-3 py-3">Годы</th><th className="px-3 py-3">Версий</th><th className="px-3 py-3">Действия</th></tr></thead>
          <tbody>{loading && <tr><td colSpan={4} className="px-3 py-6 text-center text-muted" role="status">Загружаем автомобили…</td></tr>}{!loading && cars.map((car) => <tr key={`${car.brand.slug}/${car.model.slug}/${car.gen.slug}`} className="border-t border-line">
            <td className="px-3 py-3 font-medium">{carTitle(car)}</td><td className="px-3 py-3">{yearsLabel(car.gen)}</td><td className="px-3 py-3">{car.gen.variants.length}</td>
            <td className="px-3 py-3"><div className="flex gap-2"><button type="button" disabled={busy} className="rounded-md border border-line px-2.5 py-1 text-xs disabled:opacity-50" onClick={() => edit(car)}>Изменить</button><button type="button" disabled={busy} className="rounded-md border border-line px-2.5 py-1 text-xs text-red-700 disabled:opacity-50" onClick={() => remove(car)}>Удалить</button></div></td>
          </tr>)}{!loading && cars.length === 0 && <tr><td colSpan={4} className="px-3 py-8 text-center text-muted">Автомобилей пока нет.</td></tr>}</tbody>
        </table>
      </div>
    </section>
  );
}
