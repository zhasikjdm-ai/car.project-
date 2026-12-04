"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Field, inputCls } from "@/components/forms/Field";
import type { Review, ReviewStatus } from "@/lib/data";

export type ReviewPatch = Pick<Review, "pros" | "cons" | "text" | "status">;

type Errors = Partial<Record<"pros" | "cons" | "text", string>>;

const statuses: { value: ReviewStatus; label: string }[] = [
  { value: "published", label: "Опубликован" },
  { value: "pending", label: "На модерации" },
  { value: "hidden", label: "Скрыт" },
];

export function ReviewEditor({
  review,
  onSave,
  onCancel,
  saving = false,
}: {
  review: Review;
  onSave: (patch: ReviewPatch) => void | Promise<void>;
  onCancel: () => void;
  saving?: boolean;
}) {
  const [errors, setErrors] = useState<Errors>({});
  const id = `edit-${review.id}`;

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const pros = String(data.get("pros") ?? "").trim();
    const cons = String(data.get("cons") ?? "").trim();
    const text = String(data.get("text") ?? "").trim();
    const status = String(data.get("status")) as ReviewStatus;

    const next: Errors = {};
    if (pros.length < 3) next.pros = "Опишите хотя бы одно достоинство.";
    if (cons.length < 3) next.cons = "Опишите хотя бы один недостаток.";
    if (text.length < 50) next.text = "Текст отзыва — не менее 50 символов.";
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    onSave({ pros, cons, text, status });
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4 bg-mist/60 p-4" aria-label={`Редактирование отзыва ${review.id}`} aria-busy={saving}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`${id}-pros`} label="Достоинства" error={errors.pros}>
          <textarea id={`${id}-pros`} name="pros" rows={3} defaultValue={review.pros} className={inputCls} aria-invalid={!!errors.pros} />
        </Field>
        <Field id={`${id}-cons`} label="Недостатки" error={errors.cons}>
          <textarea id={`${id}-cons`} name="cons" rows={3} defaultValue={review.cons} className={inputCls} aria-invalid={!!errors.cons} />
        </Field>
      </div>
      <Field id={`${id}-text`} label="Текст отзыва" error={errors.text}>
        <textarea id={`${id}-text`} name="text" rows={5} defaultValue={review.text} className={inputCls} aria-invalid={!!errors.text} />
      </Field>
      <Field id={`${id}-status`} label="Статус">
        <select id={`${id}-status`} name="status" defaultValue={review.status} className={`${inputCls} sm:max-w-xs`}>
          {statuses.map((s) => (
            <option key={s.value} value={s.value}>{s.label}</option>
          ))}
        </select>
      </Field>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={saving} className="rounded-lg bg-ink px-5 py-2 text-sm font-semibold text-white hover:bg-ink-2 disabled:opacity-60">{saving ? "Сохранение…" : "Сохранить"}</button>
        <button type="button" disabled={saving} onClick={onCancel} className="rounded-lg border border-line bg-white px-5 py-2 text-sm font-medium hover:bg-mist disabled:opacity-60">Отмена</button>
        <Link href={`/reviews/${review.id}/edit`} className="text-sm font-semibold text-accent-dark hover:underline">
          Полная форма (оценки, автомобиль, пробег)
        </Link>
      </div>
    </form>
  );
}
