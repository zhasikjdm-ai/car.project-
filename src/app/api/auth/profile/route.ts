import { NextResponse } from "next/server";
import { query } from "@/lib/server/db";
import { requireUser } from "@/lib/server/session";

export const runtime = "nodejs";

export async function PATCH(request: Request) {
  let user;
  try { user = await requireUser(); }
  catch { return NextResponse.json({ error: "Требуется вход в аккаунт." }, { status: 401 }); }

  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (name.length < 2 || name.length > 80) {
    return NextResponse.json({ error: "Имя должно содержать от 2 до 80 символов." }, { status: 400 });
  }

  const result = await query("UPDATE users SET name=$1 WHERE id=$2", [name, user.id]);
  if (!result.rowCount) return NextResponse.json({ error: "Пользователь не найден." }, { status: 404 });
  return NextResponse.json({ user: { ...user, name } });
}
