"use client";

import { Fragment, useEffect, useState } from "react";
import { ReviewEditor, type ReviewPatch } from "@/components/admin/ReviewEditor";
import { CarsAdminSection } from "@/components/admin/CarsAdminSection";
import { UsersAdminSection } from "@/components/admin/UsersAdminSection";
import { Tabs } from "@/components/ui/Tabs";
import { Badge } from "@/components/ui/ui";
import { formatDate, reviewOverall, type Report, type ReviewStatus, type Role, type Review } from "@/lib/data";

const tone = { published: "green", pending: "amber", hidden: "red" } as const;
const label: Record<ReviewStatus, string> = { published: "Опубликован", pending: "На модерации", hidden: "Скрыт" };

const th = "px-3 py-3 font-semibold";
const td = "px-3 py-3 align-top";
const btn = "rounded-md border border-line px-2.5 py-1 text-xs font-medium hover:bg-mist";

export function AdminPanel({ role }: { role: Role }) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [serverError, setServerError] = useState("");
  const [reviewLoadError, setReviewLoadError] = useState("");
  const [reportLoadError, setReportLoadError] = useState("");
  const [actionNotice, setActionNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const canEdit = role === "Администратор"; // правка содержимого отзывов — только у администратора

  useEffect(() => {
    const load = async () => {
      const [reviewResponse, reportResponse] = await Promise.all([fetch("/api/reviews"), fetch("/api/reports")]);
      const [reviewData, reportData] = await Promise.all([
        reviewResponse.json().catch(() => ({})), reportResponse.json().catch(() => ({})),
      ]);
      if (Array.isArray(reviewData.reviews)) {
        setReviews((reviewData.reviews as (Review & { carId: string })[]).map(({ carId, ...review }) => {
            const [brand, model, generation] = carId.split("/");
            return { ...review, brand, model, generation };
          }));
      } else if (!reviewResponse.ok) {
        setReviewLoadError(reviewData.error ?? "Не удалось загрузить отзывы из базы.");
      }
      if (Array.isArray(reportData.reports)) setReports(reportData.reports as Report[]);
      else if (!reportResponse.ok) setReportLoadError(reportData.error ?? "Не удалось загрузить жалобы из базы.");
    };
    load().catch(() => {
      setReviewLoadError("Не удалось загрузить отзывы из базы.");
      setReportLoadError("Не удалось загрузить жалобы из базы.");
    }).finally(() => setLoading(false));
  }, []);

  const saveReview = async (id: string, patch: ReviewPatch) => {
    const current = reviews.find((review) => review.id === id);
    if (!current) return;
    setServerError("");
    setActionNotice("");
    setBusyId(id);
    try {
      const response = await fetch(`/api/reviews/${id}`, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          carId: `${current.brand}/${current.model}/${current.generation}`,
          ownership: current.ownership, mileage: current.mileage, year: current.year, trim: current.trim,
          yearlyCost: current.yearlyCost, ratings: current.ratings, pros: patch.pros, cons: patch.cons, text: patch.text,
        }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error ?? "Не удалось сохранить отзыв.");
      if (patch.status !== current.status) {
        const statusResponse = await fetch(`/api/reviews/${id}`, {
          method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: patch.status }),
        });
        const statusResult = await statusResponse.json();
        if (!statusResponse.ok) throw new Error(statusResult.error ?? "Текст сохранён, но статус изменить не удалось.");
      }
      setReviews((list) => list.map((review) => review.id === id ? { ...review, ...patch } : review));
      setEditingId(null);
      setSavedId(id);
    } catch (error) {
      setServerError(error instanceof Error ? error.message : "Сервер недоступен.");
    } finally {
      setBusyId(null);
    }
  };

  const setStatus = async (id: string, status: ReviewStatus) => {
    setServerError("");
    setActionNotice("");
    setBusyId(id);
    try {
      const response = await fetch(`/api/reviews/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
      const result = await response.json();
      if (!response.ok) { setServerError(result.error ?? "Не удалось обновить отзыв."); return false; }
      setReviews((list) => list.map((r) => (r.id === id ? { ...r, status } : r)));
      setActionNotice(`Статус отзыва изменён: ${label[status].toLowerCase()}.`);
      return true;
    } catch {
      setServerError("Сервер недоступен. Не удалось обновить отзыв.");
      return false;
    } finally {
      setBusyId(null);
    }
  };
  const remove = async (id: string) => {
    setServerError("");
    setActionNotice("");
    setBusyId(id);
    try {
      const response = await fetch(`/api/reviews/${id}`, { method: "DELETE" });
      const result = await response.json();
      if (!response.ok) { setServerError(result.error ?? "Не удалось удалить отзыв."); return; }
      setReviews((list) => list.filter((r) => r.id !== id));
      setReports((list) => list.filter((p) => p.reviewId !== id));
      setActionNotice("Отзыв удалён.");
    } catch { setServerError("Сервер недоступен. Не удалось удалить отзыв."); }
    finally { setBusyId(null); }
  };

  const closeReport = async (report: Report, hideReview: boolean) => {
    setServerError("");
    setActionNotice("");
    if (hideReview && !(await setStatus(report.reviewId, "hidden"))) return;
    setBusyId(report.id);
    try {
      const response = await fetch(`/api/reports/${report.id}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status: "closed" }),
      });
      const result = await response.json();
      if (!response.ok) { setServerError(result.error ?? "Не удалось закрыть жалобу."); return; }
      setReports((list) => list.map((item) => item.id === report.id ? { ...item, status: "closed" } : item));
      setActionNotice(hideReview ? "Отзыв скрыт, жалоба закрыта." : "Жалоба отклонена и закрыта.");
    } catch { setServerError("Сервер недоступен. Не удалось закрыть жалобу."); }
    finally { setBusyId(null); }
  };

  const pending = reviews.filter((r) => r.status === "pending");

  const moderation = (
    <div className="space-y-8">
      {serverError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">{serverError}</p>}
      {actionNotice && <p role="status" className="rounded-lg bg-green-50 p-3 text-sm text-green-900">{actionNotice}</p>}
      <section aria-labelledby="mod-queue">
        <h2 id="mod-queue" className="mb-3 text-lg font-bold">Отзывы ({reviews.length}), ожидают проверки: {pending.length}</h2>
        {reviewLoadError && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{reviewLoadError}</p>}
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
              {loading && <tr><td colSpan={5} className="px-3 py-8 text-center text-muted" role="status">Загружаем отзывы…</td></tr>}
              {!loading && reviews.map((r) => {
                return (
                  <Fragment key={r.id}>
                  <tr className="border-t border-line">
                    <td className={td}>
                      <p className="font-medium">{r.carTitle ?? `${r.brand} ${r.model} ${r.generation}`}</p>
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
                              disabled={busyId !== null}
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
                          <button type="button" disabled={busyId !== null} className={btn} onClick={() => setStatus(r.id, "published")}>{busyId === r.id ? "Сохранение…" : "Одобрить"}</button>
                        )}
                        {r.status !== "hidden" && (
                          <button type="button" disabled={busyId !== null} className={btn} onClick={() => setStatus(r.id, "hidden")}>{busyId === r.id ? "Сохранение…" : "Скрыть"}</button>
                        )}
                        {canEdit && <button type="button" disabled={busyId !== null} className={`${btn} text-red-700`} onClick={() => remove(r.id)}>{busyId === r.id ? "Удаление…" : "Удалить"}</button>}
                      </div>
                      {savedId === r.id && <p role="status" className="mt-1.5 text-xs font-medium text-green-800">Изменения сохранены.</p>}
                    </td>
                  </tr>
                    {canEdit && editingId === r.id && (
                    <tr className="border-t border-line">
                      <td colSpan={5} className="p-0">
                        <ReviewEditor review={r} saving={busyId === r.id} onSave={(patch) => saveReview(r.id, patch)} onCancel={() => setEditingId(null)} />
                      </td>
                    </tr>
                  )}
                  </Fragment>
                );
              })}
              {!loading && reviews.length === 0 && !reviewLoadError && (
                <tr><td colSpan={5} className="px-3 py-8 text-center text-muted">Отзывов нет.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="mod-reports">
        <h2 id="mod-reports" className="mb-3 text-lg font-bold">Жалобы ({reports.length})</h2>
        {reportLoadError && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{reportLoadError}</p>}
        {loading ? (
          <p className="rounded-xl border border-line px-4 py-8 text-center text-sm text-muted" role="status">Загружаем жалобы…</p>
        ) : reports.length === 0 && !reportLoadError ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">Жалоб нет.</p>
        ) : reports.length === 0 ? (
          <p className="rounded-xl border border-dashed border-line px-4 py-8 text-center text-sm text-muted">Не удалось получить очередь жалоб.</p>
        ) : (
          <ul className="space-y-3">
            {reports.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line p-4">
                <div>
                  <p className="font-medium">{p.reason}</p>
                  <p className="text-sm text-muted">{p.carTitle ?? `Отзыв ${p.reviewId}`} · жалоба от {p.from} · {p.status === "closed" ? "закрыта" : "открыта"}</p>
                  {p.details && <p className="mt-1 text-sm">{p.details}</p>}
                </div>
                {p.status !== "closed" && <div className="flex flex-wrap gap-2">
                  <button type="button" disabled={busyId !== null} className={btn} onClick={() => closeReport(p, true)}>{busyId === p.id ? "Сохранение…" : "Скрыть отзыв и закрыть"}</button>
                  <button type="button" disabled={busyId !== null} className={btn} onClick={() => closeReport(p, false)}>{busyId === p.id ? "Сохранение…" : "Отклонить и закрыть"}</button>
                </div>}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );

  const tabs = [{ id: "mod", label: `Модерация (${pending.length + reports.length})`, content: moderation }];
  // Справочник автомобилей и роли доступны только администратору
  if (role === "Администратор") {
    tabs.push({ id: "cars", label: "Автомобили", content: <CarsAdminSection /> }, { id: "users", label: "Пользователи", content: <UsersAdminSection /> });
  }

  return <Tabs idPrefix="admin" tabs={tabs} />;
}
