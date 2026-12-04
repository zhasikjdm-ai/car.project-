"use client";

import { useEffect, useState } from "react";
import { formatDate, type Role, type UserRow } from "@/lib/data";

const roles: Role[] = ["Пользователь", "Модератор", "Администратор"];

export function UsersAdminSection() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<string | null>(null);

  async function loadUsers() {
    const response = await fetch("/api/admin/users");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error ?? "Не удалось загрузить пользователей.");
    setUsers(Array.isArray(data.users) ? data.users as UserRow[] : []);
  }

  useEffect(() => { loadUsers().catch((reason) => setError(reason.message)).finally(() => setLoading(false)); }, []);

  async function changeRole(id: string, role: Role) {
    setError("");
    setNotice("");
    setSavingId(id);
    try {
      const response = await fetch("/api/admin/users", {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id, role }),
      });
      const result = await response.json();
      if (!response.ok) {
        setError(result.error ?? "Не удалось изменить роль.");
        await loadUsers().catch(() => undefined);
        return;
      }
      setUsers((list) => list.map((user) => user.id === id ? { ...user, role } : user));
      setNotice("Роль пользователя изменена.");
    } catch {
      setError("Сервер недоступен. Роль не сохранена.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <section aria-labelledby="adm-users">
      <h2 id="adm-users" className="mb-3 text-lg font-bold">Пользователи и роли ({users.length})</h2>
      {error && <p role="alert" className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mb-3 rounded-lg bg-green-50 p-3 text-sm text-green-900">{notice}</p>}
      <div className="overflow-x-auto rounded-xl border border-line">
        <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
          <caption className="sr-only">Пользователи и их роли</caption>
          <thead className="bg-mist"><tr><th className="px-3 py-3">Имя</th><th className="px-3 py-3">Почта</th><th className="px-3 py-3">Регистрация</th><th className="px-3 py-3">Отзывы</th><th className="px-3 py-3">Роль</th></tr></thead>
          <tbody>{loading && <tr><td colSpan={5} className="px-3 py-6 text-center text-muted" role="status">Загружаем пользователей…</td></tr>}{!loading && users.map((user) => <tr key={user.id} className="border-t border-line">
            <th scope="row" className="px-3 py-3 font-medium">{user.name}</th><td className="px-3 py-3">{user.email}</td>
            <td className="px-3 py-3">{formatDate(String(user.registered).slice(0, 10))}</td><td className="px-3 py-3">{user.reviews}</td>
            <td className="px-3 py-3"><label className="sr-only" htmlFor={`role-${user.id}`}>Роль пользователя {user.name}</label>
              <select id={`role-${user.id}`} disabled={savingId !== null} value={user.role} onChange={(event) => changeRole(user.id, event.target.value as Role)} className="rounded-md border border-line bg-white px-2 py-1.5 text-sm disabled:opacity-60">
                {roles.map((role) => <option key={role}>{role}</option>)}
              </select>
            </td>
          </tr>)}{!loading && users.length === 0 && <tr><td colSpan={5} className="px-3 py-8 text-center text-muted">Пользователей пока нет.</td></tr>}</tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-muted">Менять роли может только администратор. Свой доступ к роли администратора нельзя снять из этой панели.</p>
    </section>
  );
}
