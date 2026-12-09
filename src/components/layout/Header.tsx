"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { canModerate, useAuth } from "@/lib/auth";

const nav = [
  { href: "/cars", label: "Каталог" },
  { href: "/reviews", label: "Отзывы" },
  { href: "/reliable", label: "Надёжные автомобили" },
  { href: "/compare", label: "Сравнение" },
  { href: "/about", label: "О проекте" },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const { user, ready, logout } = useAuth();
  const router = useRouter();

  function signOut() {
    logout();
    setOpen(false);
    router.push("/");
  }

  const accountLinks = user
    ? [
        { href: "/profile", label: `Профиль (${user.name})` },
        { href: "/profile/reviews", label: "Мои отзывы" },
        { href: "/profile/favorites", label: "Избранное" },
        { href: "/profile/comparisons", label: "Сохранённые сравнения" },
        ...(canModerate(user.role) ? [{ href: "/admin", label: "Панель управления" }] : []),
      ]
    : [
        { href: "/login", label: "Войти" },
        { href: "/register", label: "Регистрация" },
      ];

  return (
    <header className="sticky top-0 z-40 bg-ink text-white">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:rounded focus:bg-accent focus:px-3 focus:py-1.5 focus:text-ink"
      >
        Перейти к содержимому
      </a>
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
          <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-ink">
            C
          </span>
          CarReview
        </Link>

        <nav aria-label="Основная навигация" className="ml-6 hidden items-center gap-1 md:flex">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} className="rounded-md px-3 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-white">
              {n.label}
            </Link>
          ))}
        </nav>

        <form action="/cars" role="search" className="ml-auto hidden flex-1 max-w-xs lg:block">
          <label htmlFor="header-search" className="sr-only">
            Поиск автомобиля
          </label>
          <input
            id="header-search"
            name="q"
            type="search"
            placeholder="Марка или модель"
            className="w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/55"
          />
        </form>

        <div className="ml-auto hidden items-center gap-2 md:flex lg:ml-0">
          {!ready ? (
            <span aria-hidden="true" className="h-9 w-44" />
          ) : user ? (
            <>
              {canModerate(user.role) && (
                <Link href="/admin" className="rounded-md px-3 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-white">
                  Панель
                </Link>
              )}
              <Link href="/profile/reviews" className="rounded-md px-3 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-white">
                Мои отзывы
              </Link>
              <Link href="/profile/favorites" className="rounded-md px-3 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-white">
                Избранное
              </Link>
              <Link href="/profile" className="flex items-center gap-2 rounded-md px-3 py-2 text-sm text-white/90 hover:bg-white/10">
                <span aria-hidden="true" className="grid h-7 w-7 place-items-center rounded-full bg-accent text-xs font-bold text-ink">
                  {user.name[0]}
                </span>
                <span className="leading-tight">
                  {user.name}
                  <span className="block text-[11px] text-white/60">{user.role}</span>
                </span>
              </Link>
              <button type="button" onClick={signOut} className="rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold hover:bg-white/10">
                Выйти
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-md px-3 py-2 text-sm text-white/80 hover:bg-white/10 hover:text-white">
                Войти
              </Link>
              <Link href="/register" className="rounded-lg bg-accent px-4 py-2 text-sm font-semibold text-ink hover:brightness-95">
                Регистрация
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="ml-auto grid h-10 w-10 place-items-center rounded-md hover:bg-white/10 md:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Закрыть меню" : "Открыть меню"}
          onClick={() => setOpen((x) => !x)}
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>

      {open && (
        <div id="mobile-menu" className="border-t border-white/10 md:hidden">
          <div className="mx-auto max-w-6xl space-y-1 px-4 py-3">
            <form action="/cars" role="search" className="pb-2">
              <label htmlFor="mobile-search" className="sr-only">
                Поиск автомобиля
              </label>
              <input
                id="mobile-search"
                name="q"
                type="search"
                placeholder="Марка или модель"
                className="w-full rounded-lg border border-white/15 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/55"
              />
            </form>
            {[...nav, ...(ready ? accountLinks : [])].map((n) => (
              <Link
                key={n.href}
                href={n.href}
                onClick={() => setOpen(false)}
                className="block rounded-md px-3 py-2.5 text-white/90 hover:bg-white/10"
              >
                {n.label}
              </Link>
            ))}
            {ready && user && (
              <button type="button" onClick={signOut} className="block w-full rounded-md px-3 py-2.5 text-left text-white/90 hover:bg-white/10">
                Выйти
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
