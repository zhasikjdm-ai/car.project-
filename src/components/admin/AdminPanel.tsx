"use client";

import { Fragment, useEffect, useState } from "react";
import { ReviewEditor, type ReviewPatch } from "@/components/admin/ReviewEditor";
import { Tabs } from "@/components/ui/Tabs";
import { Badge } from "@/components/ui/ui";
import {
  allCars,
  carTitle,
  formatDate,
  getCar,
  reports as initialReports,
  reviewOverall,
  reviews as initialReviews,
  users as initialUsers,
  yearsLabel,
  type ReviewStatus,
  type Role,
  type Review,
} from "@/lib/data";

const roles: Role[] = ["Пользователь", "Модератор", "Администратор"];
const tone = { published: "green", pending: "amber", hidden: "red" } as const;
const label: Record<ReviewStatus, string> = { published: "Опубликован", pending: "На модерации", hidden: "Скрыт" };

const th = "px-3 py-3 font-semibold";
const td = "px-3 py-3 align-top";
const btn = "rounded-md border border-line px-2.5 py-1 text-xs font-medium hover:bg-mist";

export function AdminPanel({ role }: { role: Role }) {
  const [reviews, setReviews] = useState(initialReviews);
  const [reports, setReports] = useState(initialReports);
  const [users, setUsers] = useState(initialUsers);
  const [removed, setRemoved] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [serverError, setServerError] = useState("");
  const canEdit = role === "Администратор"; // правка содержимого отзывов — только у администратора

  useEffect(() => {
    fetch("/api/reviews").then((r) => r.json()).then((data) => {
      if (!Array.isArray(data.reviews)) return;
      setReviews((data.reviews as (Review & { carId: string })[]).map(({ carId, ...r }) => {
        const [brand, model, generation] = carId.split("/");
        return { ...r, brand, model, generation };
      }));
    }).catch(() => setServerError("Не удалось загрузить отзывы из базы."));
  }, []);

  const saveReview = (id: string, patch: ReviewPatch) => {
    setReviews((list) => list.map((r) => (r.id === id ? { ...r, ...patch } : r)));
    setEditingId(null);
    setSavedId(id);
  };

  const setStatus = async (id: string, status: ReviewStatus) => {
    const response = await fetch(`/api/reviews/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    const result = await response.json();
    if (!response.ok) { setServerError(result.error ?? "Не удалось обновить отзыв."); return; }
    setReviews((list) => list.map((r) => (r.id === id ? { ...r, status } : r)));
  };
  const remove = async (id: string) => {
    const response = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
    const result = await response.json();
    if (!response.ok) { setServerError(result.error ?? "Не удалось удалить отзыв."); return; }
    setReviews((list) => list.filter((r) => r.id !== id));
    setReports((list) => list.filter((p) => p.reviewId !== id));
  };

  const pending = reviews.filter((r) => r.status === "pending");

  const moderation = (
    <div className="space-y-8">
      {serverError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{serverError}</p>}
      <section aria-labelledby="mod-queue">
        <h2 id="mod-queue" className="mb-3 text-lg font-bold">Отзывы ({reviews.length}), ожидают проверки: {pending.length}</h2>
        <div className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[44rem] border-collapse text-left text-sm">
            <caption className="sr-only">Список отзывов для модерации</caption>
            <thead className="bg-mist">
              <tr>
                <th scope="col" className={th}>Автомобиль</th>
                <th scope="col" className={th}>Автор</th>
                <th scope="col" className={th}>Оценка</th>
                <th scope="col" className={th}>Статус</th>
                <th scope="col" className={th}>Действия</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((r) => {
                const car = getCar(r.brand, r.model, r.generation);
                return (
                  <Fragment key={r.id}>
                  <tr className="border-t border-line">
                    <td className={td}>
                      <p className="font-medium">{car ? carTitle(car) : "—"}</p>
                      <p className="mt-0.5 max-w-xs text-xs text-muted">{r.text.slice(0, 80)}…</p>
                    </td>
                    <td className={td}>
                      {r.author}
                      <p className="text-xs text-muted">{formatDate(r.date)}</p>
                    </td>
                    <td className={td}>{reviewOverall(r).toFixed(1)}</td>
                    <td className={td}><Badge tone={tone[r.status]}>{label[r.status]}</Badge></td>
                    <td className={td}>
                      <div className="flex flex-wrap gap-1.5">
                        {canEdit && (
                          <button
                            type="button"
                            className={btn}
                            aria-expanded={editingId === r.id}
                            onClick={() => {
                              setSavedId(null);
                              setEditingId(editingId === r.id ? null : r.id);
                            }}
                          >
                            Редактировать
                          </button>
                        )}
                        {r.status !== "published" && (
                          <button type="button" className={btn} onClick={() => setStatus(r.id, "published")}>Одобрить</button>
                        )}
                        {r.status !== "hidden" && (
                          <button type="button" className={btn} onClick={() => setStatus(r.id, "hidden")}>Скрыть</button>
                        )}
                        {canEdit && <button type="button" className={`${btn} text-red-700`} onClick={() => remove(r.id)}>Удалить</button>}
                      </div>
                      {savedId === r.id && <p role="status" className="mt-1.5 text-xs font-medium text-green-800">Изменения сохранены.</p>}
                    </td>
                  </tr>
                  {canEdit && editingId === r.id && (
                    <tr className="border-t border-line">
                      <td colSpan={5} className="p-0">
                        <ReviewEditor review={r} onSave={(patch) => saveReview(r.id, patch)} onCancel={() => setEditingId(null)} />
                      </td>
                    </tr>
                  )}
                  </Fragment>
                );
              })}
              {reviews.length === 0 && (
                <tr><td colSpan={5} className="px-3 py-8 text-center text-muted">Отзывов нет.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="mod-reports">
        <h2 id="mod-reports" className="mb-3 text-lg font-bold">Жалобы ({reports.length})</h2>
        {reports.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">Жалоб нет.</p>
        ) : (
          <ul className="space-y-3">
            {reports.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-4">
                <div>
                  <p className="font-medium">{p.reason}</p>
                  <p className="text-sm text-muted">Отзыв {p.reviewId} · жалоба от {p.from}</p>
                </div>
                <div className="flex gap-2">
                  <button type="button" className={btn} onClick={() => { setStatus(p.reviewId, "hidden"); setReports((l) => l.filter((x) => x.id !== p.id)); }}>
                    Скрыть отзыв
                  </button>
                  <button type="button" className={btn} onClick={() => setReports((l) => l.filter((x) => x.id !== p.id))}>
                    Отклонить
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );

  const cars = (
    <section aria-labelledby="adm-cars">
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 id="adm-cars" className="text-lg font-bold">Автомобили ({allCars().length - removed.length})</h2>
        <button type="button" className={`${btn} bg-ink text-white hover:bg-ink-2`} onClick={() => alert("Демо: форма добавления автомобиля будет на этапе 7.")}>
          + Добавить
        </button>
      </div>
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
          <caption className="sr-only">Справочник автомобилей</caption>
          <thead className="bg-mist">
            <tr>
              <th scope="col" className={th}>Автомобиль</th>
              <th scope="col" className={th}>Годы</th>
              <th scope="col" className={th}>Версий</th>
              <th scope="col" className={th}>Действия</th>
            </tr>
          </thead>
          <tbody>
            {allCars()
              .filter((c) => !removed.includes(`${c.brand.slug}/${c.model.slug}/${c.gen.slug}`))
              .map((c) => {
                const k = `${c.brand.slug}/${c.model.slug}/${c.gen.slug}`;
                return (
                  <tr key={k} className="border-t border-line">
                    <td className={`${td} font-medium`}>{carTitle(c)}</td>
                    <td className={td}>{yearsLabel(c.gen)}</td>
                    <td className={td}>{c.gen.variants.length}</td>
                    <td className={td}>
                      <div className="flex gap-1.5">
                        <button type="button" className={btn} onClick={() => alert("Демо: редактирование будет на этапе 7.")}>Изменить</button>
                        <button type="button" className={`${btn} text-red-700`} onClick={() => setRemoved((l) => [...l, k])}>Удалить</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
          </tbody>
        </table>
      </div>
    </section>
  );

  const usersTab = (
    <section aria-labelledby="adm-users">
      <h2 id="adm-users" className="mb-3 text-lg font-bold">Пользователи и роли ({users.length})</h2>
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
          <caption className="sr-only">Пользователи и их роли</caption>
          <thead className="bg-mist">
            <tr>
              <th scope="col" className={th}>Имя</th>
              <th scope="col" className={th}>Почта</th>
              <th scope="col" className={th}>Регистрация</th>
              <th scope="col" className={th}>Роль</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-line">
                <th scope="row" className={`${td} font-medium`}>{u.name}</th>
                <td className={td}>{u.email}</td>
                <td className={td}>{formatDate(u.registered)}</td>
                <td className={td}>
                  <label className="sr-only" htmlFor={`role-${u.id}`}>Роль пользователя {u.name}</label>
                  <select
                    id={`role-${u.id}`}
                    value={u.role}
                    onChange={(e) => setUsers((l) => l.map((x) => (x.id === u.id ? { ...x, role: e.target.value as Role } : x)))}
                    className="rounded-md border border-line bg-white px-2 py-1.5 text-sm"
                  >
                    {roles.map((r) => (
                      <option key={r}>{r}</option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">
        Модератор не может менять характеристики автомобилей, роли и назначать других модераторов — эти права только у администратора.
      </p>
    </section>
  );

  const tabs = [{ id: "mod", label: `Модерация (${pending.length + reports.length})`, content: moderation }];
  // Справочник автомобилей и роли доступны только администратору
  if (role === "Администратор") {
    tabs.push({ id: "cars", label: "Автомобили", content: cars }, { id: "users", label: "Пользователи", content: usersTab });
  }

  return <Tabs idPrefix="admin" tabs={tabs} />;
}
