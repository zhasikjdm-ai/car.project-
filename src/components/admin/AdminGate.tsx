"use client";

import Link from "next/link";
import { AdminNavigation } from "@/components/admin/AdminNavigation";
import { AdminPanel } from "@/components/admin/AdminPanel";
import { RequireRole } from "@/components/auth/RequireRole";
import { Badge } from "@/components/ui/ui";
import type { Role } from "@/lib/data";

type Section = "reviews" | "reports";

const tasks: { href: string; title: string; text: string; roles?: Role[] }[] = [
  { href: "/admin/reviews", title: "Модерация отзывов", text: "Проверяйте новые отзывы, меняйте их статус и открывайте редактирование." },
  { href: "/admin/reports", title: "Жалобы", text: "Изучайте жалобы пользователей, скрывайте отзывы или закрывайте обращения." },
  { href: "/admin/cars", title: "Каталог автомобилей", text: "Добавляйте отдельные страницы автомобилей и редактируйте характеристики.", roles: ["Администратор"] },
  { href: "/admin/users", title: "Пользователи и роли", text: "Просматривайте аккаунты и назначайте права доступа.", roles: ["Администратор"] },
];

export function AdminGate({ section }: { section?: Section }) {
  return (
    <RequireRole
      roles={["Модератор", "Администратор"]}
      deniedText="Панель управления доступна только модераторам и администраторам."
    >
      {(user) => (
        <div>
          <AdminNavigation />
          {section ? (
            <AdminPanel role={user.role} section={section} />
          ) : (
            <>
              <div className="mb-5 flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold">Рабочие разделы</h2>
                <Badge>{user.role}</Badge>
              </div>
              <ul className="grid gap-4 sm:grid-cols-2">
                {tasks.filter((task) => !task.roles || task.roles.includes(user.role)).map((task) => (
                  <li key={task.href}>
                    <Link href={task.href} className="block h-full rounded-xl border border-line bg-white p-5 transition hover:border-accent hover:shadow-sm">
                      <h3 className="font-semibold">{task.title}<span aria-hidden="true" className="ml-2 text-accent-dark">→</span></h3>
                      <p className="mt-2 text-sm text-muted">{task.text}</p>
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-5 text-sm text-muted">Доступы разделены по ролям: модераторам доступны отзывы и жалобы, администратору — также автомобили и управление пользователями.</p>
            </>
          )}
        </div>
      )}
    </RequireRole>
  );
}
