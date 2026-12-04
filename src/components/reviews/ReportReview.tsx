"use client";

import { useState, type FormEvent } from "react";

const reasons = ["Нецензурная лексика", "Спам или реклама", "Недостоверная информация", "Оскорбления", "Другое"];

export function ReportReview({ reviewId }: { reviewId: string }) {
  const [message, setMessage] = useState("");
  const [messageTone, setMessageTone] = useState<"error" | "success">("success");
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setSubmitting(true);
    setMessage("");
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId, reason: data.get("reason"), details: data.get("details") }),
      });
      const result = await response.json();
      if (!response.ok) {
        setMessageTone("error");
        setMessage(result.error ?? "Не удалось отправить жалобу.");
        return;
      }
      setMessageTone("success");
      setMessage("Жалоба отправлена модераторам.");
      setOpen(false);
    } catch {
      setMessageTone("error");
      setMessage("Сервер недоступен. Попробуйте позже.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="text-sm">
      <button type="button" aria-expanded={open} aria-controls={`report-form-${reviewId}`} className="hover:text-ink hover:underline" onClick={() => setOpen((value) => !value)}>
        Пожаловаться
      </button>
      {open && (
        <form id={`report-form-${reviewId}`} onSubmit={submit} aria-busy={submitting} className="mt-3 grid gap-2 rounded-lg border border-line bg-mist p-3 sm:grid-cols-[12rem_1fr_auto]">
          <label className="sr-only" htmlFor={`report-reason-${reviewId}`}>Причина жалобы</label>
          <select id={`report-reason-${reviewId}`} name="reason" required className="rounded-md border border-line bg-white px-2 py-2">
            <option value="">Выберите причину</option>
            {reasons.map((reason) => <option key={reason}>{reason}</option>)}
          </select>
          <label className="sr-only" htmlFor={`report-details-${reviewId}`}>Пояснение</label>
          <input id={`report-details-${reviewId}`} name="details" maxLength={2000} placeholder="Краткое пояснение (необязательно)" className="rounded-md border border-line bg-white px-3 py-2" />
          <button type="submit" disabled={submitting} className="rounded-md bg-ink px-3 py-2 font-semibold text-white disabled:opacity-60">{submitting ? "Отправка…" : "Отправить"}</button>
        </form>
      )}
      {message && <p role={messageTone === "error" ? "alert" : "status"} className={`mt-2 text-xs ${messageTone === "error" ? "text-red-700" : "text-green-800"}`}>{message}</p>}
    </div>
  );
}
