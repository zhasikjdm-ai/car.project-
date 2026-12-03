import { NextResponse } from "next/server";
import { query } from "@/lib/server/db";
import { requireUser } from "@/lib/server/session";
import type { Role } from "@/lib/data";

export const runtime = "nodejs";
const roles: Role[] = ["Пользователь", "Модератор", "Администратор"];

async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "Администратор") throw new Error("FORBIDDEN");
  return user;
}

export async function GET() {
  try { await requireAdmin(); }
  catch (error) {
    const status = error instanceof Error && error.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json({ error: status === 403 ? "Недостаточно прав." : "Требуется вход в аккаунт." }, { status });
  }
  const { rows } = await query<Record<string, unknown>>(
    `SELECT users.id, users.name, users.email, users.role, users.created_at AS registered,
            COUNT(reviews.id)::int AS reviews
       FROM users LEFT JOIN reviews ON reviews.user_id=users.id
      GROUP BY users.id
      ORDER BY users.created_at DESC`,
  );
  return NextResponse.json({ users: rows });
}

export async function PATCH(request: Request) {
  let actor;
  try { actor = await requireAdmin(); }
  catch (error) {
    const status = error instanceof Error && error.message === "FORBIDDEN" ? 403 : 401;
    return NextResponse.json({ error: status === 403 ? "Недостаточно прав." : "Требуется вход в аккаунт." }, { status });
  }
  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  const role = body?.role as Role;
  if (!id || !roles.includes(role)) return NextResponse.json({ error: "Проверьте пользователя и роль." }, { status: 400 });
  if (id === actor.id && role !== "Администратор") {
    return NextResponse.json({ error: "Нельзя снять роль администратора у своей учётной записи." }, { status: 400 });
  }
  const result = await query("UPDATE users SET role=$1 WHERE id=$2", [role, id]);
  if (!result.rowCount) return NextResponse.json({ error: "Пользователь не найден." }, { status: 404 });
  return NextResponse.json({ ok: true, id, role });
}
