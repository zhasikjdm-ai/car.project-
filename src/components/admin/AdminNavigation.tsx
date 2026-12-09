"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";

const shared = [
  { href: "/admin", label: "Обзор" },
  { href: "/admin/reviews", label: "Отзывы" },
  { href: "/admin/reports", label: "Жалобы" },
];
const adminOnly = [
  { href: "/admin/cars", label: "Автомобили" },
  { href: "/admin/users", label: "Пользователи и роли" },
];

export function AdminNavigation() {
  const pathname = usePathname();
  const { user } = useAuth();
  const items = user?.role === "Администратор" ? [...shared, ...adminOnly] : shared;
  return (
    <nav aria-label="Разделы панели управления" className="mb-6 -mx-4 overflow-x-auto border-b border-line px-4 sm:mx-0 sm:px-0">
      <ul className="flex min-w-max gap-1">
        {items.map((item) => {
          const active = pathname === item.href || (item.href !== "/admin" && pathname.startsWith(`${item.href}/`));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`-mb-px block border-b-2 px-3 py-3 text-sm font-semibold ${active ? "border-accent text-ink" : "border-transparent text-muted hover:text-ink"}`}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
