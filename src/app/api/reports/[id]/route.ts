import { NextResponse } from "next/server";
import { query } from "@/lib/server/db";
import { requireUser } from "@/lib/server/session";

export const runtime = "nodejs";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  let user;
  try { user = await requireUser(); }
  catch { return NextResponse.json({ error: "Требуется вход в аккаунт." }, { status: 401 }); }
  if (user.role !== "Модератор" && user.role !== "Администратор") {
    return NextResponse.json({ error: "Недостаточно прав." }, { status: 403 });
  }
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const status = body?.status;
  if (status !== "open" && status !== "closed") {
    return NextResponse.json({ error: "Статус жалобы должен быть open или closed." }, { status: 400 });
  }
  let result;
  try {
    result = await query(
      "UPDATE review_reports SET status=$1, resolved_at=$2 WHERE id=$3",
      [status, status === "closed" ? new Date().toISOString() : null, id],
    );
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "42P01") {
      return NextResponse.json({ error: "В базе ещё нет таблицы жалоб. Примените migrations/001_review_reports.sql к PostgreSQL." }, { status: 503 });
    }
    throw error;
  }
  if (!result.rowCount) return NextResponse.json({ error: "Жалоба не найдена." }, { status: 404 });
  return NextResponse.json({ ok: true, id, status });
}
