"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Field, FormStatus, inputCls } from "@/components/forms/Field";
import { demoAccounts, homeFor, loginRoles, useAuth } from "@/lib/auth";
import type { Role } from "@/lib/data";

type Errors = Partial<Record<"name" | "email" | "password" | "confirm", string>>;

const roleHint: Record<Role, string> = {
  Пользователь: "Пишите отзывы, оценивайте автомобили и управляйте своим профилем.",
  Модератор: "Проверяйте отзывы и жалобы, скрывайте нарушения правил.",
  Администратор: "Полное управление: модерация, автомобили, пользователи и роли.",
};

function safeNext(): string | null {
  const next = new URLSearchParams(window.location.search).get("next");
  return next && next.startsWith("/") && !next.startsWith("//") ? next : null;
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const { login, register } = useAuth();

  const [role, setRole] = useState<Role>("Пользователь");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState("");

  const demo = demoAccounts.find((a) => a.role === role)!;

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

    const result = await (isRegister ? register(name, email, password) : login(email, password, role));
    if (!result.ok) {
      setFormError(result.error);
      return;
    }
    router.push((!isRegister && safeNext()) || homeFor(result.user.role));
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-line bg-white p-6 shadow-sm sm:p-8">
      <h1 className="text-2xl font-bold tracking-tight">{isRegister ? "Создать аккаунт" : "Вход в аккаунт"}</h1>
      <p className="mt-1 text-sm text-muted">
        {isRegister ? "Чтобы публиковать отзывы и оценивать автомобили." : "Выберите, как вы хотите войти."}
      </p>

      {!isRegister && (
        <div className="mt-5">
          <div role="radiogroup" aria-label="Тип входа" className="grid grid-cols-3 gap-1 rounded-xl bg-mist p-1">
            {loginRoles.map((r) => (
              <button
                key={r}
                type="button"
                role="radio"
                aria-checked={role === r}
                onClick={() => {
                  setRole(r);
                  setFormError("");
                }}
                className={`rounded-lg px-2 py-2 text-xs font-semibold sm:text-sm ${
                  role === r ? "bg-ink text-white shadow-sm" : "text-ink-3 hover:bg-white"
                }`}
              >
                {r === "Администратор" ? "Админ" : r}
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted">{roleHint[role]}</p>
        </div>
      )}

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

        <button type="submit" className="w-full rounded-lg bg-accent px-4 py-3 font-semibold text-ink hover:brightness-95">
          {isRegister ? "Зарегистрироваться" : `Войти как ${role === "Администратор" ? "админ" : role.toLowerCase()}`}
        </button>
      </form>

      {!isRegister && (
        <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <p className="font-semibold">Демо-доступ: {role}</p>
          <p className="mt-1">
            Почта: <code>{demo.email}</code>
            <br />
            Пароль: <code>{demo.password}</code>
          </p>
          <button
            type="button"
            onClick={() => {
              setEmail(demo.email);
              setPassword(demo.password);
              setErrors({});
              setFormError("");
            }}
            className="mt-2 rounded-md border border-amber-300 bg-white px-2.5 py-1 font-medium hover:bg-amber-100"
          >
            Подставить данные
          </button>
        </div>
      )}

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
