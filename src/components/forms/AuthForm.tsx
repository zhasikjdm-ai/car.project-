"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Field, FormStatus, inputCls } from "@/components/forms/Field";
import { homeFor, useAuth } from "@/lib/auth";

type Errors = Partial<Record<"name" | "email" | "password" | "confirm", string>>;

function safeNext(): string | null {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const { login, register } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const name = String(data.get("name") ?? "").trim();
    const confirm = String(data.get("confirm") ?? "");

    const next: Errors = {};
    if (isRegister && name.length < 2) next.name = "Введите имя (не короче 2 символов).";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = "Введите корректный адрес электронной почты.";
    if (password.length < 8) next.password = "Пароль должен быть не короче 8 символов.";
    if (isRegister && confirm !== password) next.confirm = "Пароли не совпадают.";

    setErrors(next);
    setFormError("");
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      const result = await (isRegister ? register(name, email, password) : login(email, password));
      if (!result.ok) {
        setFormError(result.error);
        return;
      }
      router.push((!isRegister && safeNext()) || homeFor(result.user.role));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight">{isRegister ? "Создать аккаунт" : "Вход в аккаунт"}</h1>
      <p className="mt-1 text-sm text-muted">
        {isRegister ? "Чтобы публиковать отзывы и оценивать автомобили." : "Введите данные аккаунта. Доступ зависит от роли, назначенной сервером."}
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-5 space-y-4">
        {isRegister && (
          <Field id="name" label="Имя" error={errors.name}>
            <input id="name" name="name" autoComplete="name" className={inputCls} aria-invalid={!!errors.name} aria-describedby={errors.name ? "name-error" : undefined} />
          </Field>
        )}
        <Field id="email" label="Электронная почта" error={errors.email}>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputCls}
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
          />
        </Field>
        <Field id="password" label="Пароль" hint={isRegister ? "Не короче 8 символов." : undefined} error={errors.password}>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isRegister ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputCls}
            aria-invalid={!!errors.password}
            aria-describedby={errors.password ? "password-error" : isRegister ? "password-hint" : undefined}
          />
        </Field>
        {isRegister && (
          <Field id="confirm" label="Повторите пароль" error={errors.confirm}>
            <input id="confirm" name="confirm" type="password" autoComplete="new-password" className={inputCls} aria-invalid={!!errors.confirm} aria-describedby={errors.confirm ? "confirm-error" : undefined} />
          </Field>
        )}

        {formError && <FormStatus tone="error">{formError}</FormStatus>}

        <button type="submit" disabled={submitting} className="w-full rounded-lg bg-accent px-4 py-3 font-semibold text-ink hover:brightness-95 disabled:opacity-60">
          {submitting ? "Проверка…" : isRegister ? "Зарегистрироваться" : "Войти"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        {isRegister ? (
          <>
            Уже есть аккаунт? <Link href="/login" className="font-semibold text-accent-dark hover:underline">Войти</Link>
          </>
        ) : (
          <>
            Нет аккаунта? <Link href="/register" className="font-semibold text-accent-dark hover:underline">Зарегистрироваться</Link>
          </>
        )}
      </p>
    </div>
  );
}
