"use client";

import { useState, type FormEvent } from "react";

const reasons = ["Нецензурная лексика", "Спам или реклама", "Недостоверная информация", "Оскорбления", "Другое"];

export function ReportReview({ reviewId }: { reviewId: string }) {
  const [message, setMessage] = useState("");
  const [open, setOpen] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reviewId, reason: data.get("reason"), details: data.get("details") }),
      });
      const result = await response.json();
      if (!response.ok) { setMessage(result.error ?? "Не удалось отправить жалобу."); return; }
      setMessage("Жалоба отправлена модераторам.");
      setOpen(false);
    } catch {
      setMessage("Сервер недоступен. Попробуйте позже.");
    }
  }

  return (
    <div className="text-sm">
      <button type="button" className="hover:text-ink hover:underline" onClick={() => setOpen((value) => !value)}>
        Пожаловаться
      </button>
      {open && (
        <form onSubmit={submit} className="mt-3 grid gap-2 rounded-lg border border-line bg-mist p-3 sm:grid-cols-[12rem_1fr_auto]">
          <label className="sr-only" htmlFor={`report-reason-${reviewId}`}>Причина жалобы</label>
          <select id={`report-reason-${reviewId}`} name="reason" required className="rounded-md border border-line bg-white px-2 py-2">
            <option value="">Выберите причину</option>
            {reasons.map((reason) => <option key={reason}>{reason}</option>)}
          </select>
          <label className="sr-only" htmlFor={`report-details-${reviewId}`}>Пояснение</label>
          <input id={`report-details-${reviewId}`} name="details" maxLength={2000} placeholder="Краткое пояснение (необязательно)" className="rounded-md border border-line bg-white px-3 py-2" />
          <button type="submit" className="rounded-md bg-ink px-3 py-2 font-semibold text-white">Отправить</button>
        </form>
      )}
      {message && <p role="status" className="mt-2 text-xs">{message}</p>}
    </div>
  );
}
