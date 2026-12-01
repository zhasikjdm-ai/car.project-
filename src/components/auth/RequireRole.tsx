"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { useAuth, type SessionUser } from "@/lib/auth";
import { ButtonLink } from "@/components/ui/ui";
import type { Role } from "@/lib/data";

/**
 * Показывает содержимое только вошедшим пользователям.
 * roles — допустимые роли (если не указано, подходит любая роль);
 * allow — дополнительное условие (например, «автор или администратор»).
 * children может быть функцией, чтобы получить текущего пользователя.
 */
export function RequireRole({
  roles,
  allow,
  deniedText,
  children,
}: {
  roles?: Role[];
  allow?: (user: SessionUser) => boolean;
  deniedText?: string;
  children: ReactNode | ((user: SessionUser) => ReactNode);
}) {
  const { user, ready } = useAuth();
  const pathname = usePathname();

  if (!ready) {
    return <p role="status" className="py-12 text-center text-sm text-muted">Проверяем доступ…</p>;
  }

  if (!user) {
    return (
      <div role="alert" className="mx-auto max-w-md rounded-2xl border border-line p-8 text-center">
        <h2 className="text-lg font-bold">Требуется вход</h2>
        <p className="mt-2 text-sm text-muted">Эта страница доступна только авторизованным пользователям.</p>
        <div className="mt-5 flex justify-center gap-3">
          <ButtonLink href={`/login?next=${encodeURIComponent(pathname)}`}>Войти</ButtonLink>
          <ButtonLink href="/register" variant="secondary">Регистрация</ButtonLink>
        </div>
      </div>
    );
  }

  const roleOk = !roles || roles.includes(user.role);
  if (!roleOk || (allow && !allow(user))) {
    return (
      <div role="alert" className="mx-auto max-w-md rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
        <h2 className="text-lg font-bold text-red-900">Недостаточно прав</h2>
        <p className="mt-2 text-sm text-red-900/80">
          {deniedText ?? `У роли «${user.role}» нет доступа к этой странице.`}
        </p>
        <p className="mt-4 text-sm">
          <Link href="/" className="font-semibold text-accent-dark hover:underline">На главную</Link>
        </p>
      </div>
    );
  }

  return <>{typeof children === "function" ? children(user) : children}</>;
}
