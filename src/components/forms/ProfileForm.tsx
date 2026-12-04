"use client";

import { useState, type FormEvent } from "react";
import { Field, FormStatus, inputCls } from "@/components/forms/Field";
import { useAuth } from "@/lib/auth";

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const { refreshUser } = useAuth();
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [saving, setSaving] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const n = String(new FormData(e.currentTarget).get("name") ?? "").trim();
    if (n.length < 2) {
      setError("Введите имя (не короче 2 символов).");
      setDone(false);
      return;
    }
    setError("");
    setDone(false);
    setSaving(true);
    try {
      const response = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: n }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Не удалось сохранить профиль.");
        return;
      }
      await refreshUser();
      setDone(true);
    } catch {
      setError("Сервер недоступен. Попробуйте ещё раз.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <Field id="p-name" label="Имя" error={error}>
        <input id="p-name" name="name" defaultValue={name} className={inputCls} aria-invalid={!!error} aria-describedby={error ? "p-name-error" : undefined} />
      </Field>
      <Field id="p-email" label="Электронная почта" hint="Изменение почты появится вместе с авторизацией.">
        <input id="p-email" defaultValue={email} readOnly className={`${inputCls} bg-mist`} aria-describedby="p-email-hint" />
      </Field>
      <button type="submit" disabled={saving} className="rounded-lg bg-ink px-5 py-2.5 text-sm font-semibold text-white hover:bg-ink-2 disabled:opacity-60">
        {saving ? "Сохранение…" : "Сохранить"}
      </button>
      {done && <FormStatus tone="success">Изменения сохранены.</FormStatus>}
    </form>
  );
}
