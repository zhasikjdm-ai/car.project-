import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { query } from "@/lib/server/db";
import { requireUser } from "@/lib/server/session";

export const runtime = "nodejs";
const reasons = ["Нецензурная лексика", "Спам или реклама", "Недостоверная информация", "Оскорбления", "Другое"];

function reportSchemaError(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "42P01"
    ? NextResponse.json({ error: "В базе ещё нет таблицы жалоб. Примените migrations/001_review_reports.sql к PostgreSQL." }, { status: 503 })
    : null;
}

export async function GET() {
  let user;
  try { user = await requireUser(); }
  catch { return NextResponse.json({ error: "Требуется вход в аккаунт." }, { status: 401 }); }
  if (user.role !== "Модератор" && user.role !== "Администратор") {
    return NextResponse.json({ error: "Недостаточно прав." }, { status: 403 });
  }
  let rows: Record<string, unknown>[];
  try {
    ({ rows } = await query<Record<string, unknown>>(
      `SELECT reports.id, reports.review_id AS "reviewId", reports.reason, reports.details,
              reports.status, reports.created_at AS "createdAt", reviews.author AS "reviewAuthor",
              cars.title AS "carTitle", COALESCE(users.name, 'Удалённый пользователь') AS "from"
         FROM review_reports reports
         JOIN reviews ON reviews.id=reports.review_id
         JOIN cars ON cars.id=reviews.car_id
         LEFT JOIN users ON users.id=reports.user_id
        ORDER BY CASE WHEN reports.status='open' THEN 0 ELSE 1 END, reports.created_at DESC`,
    ));
  } catch (error) {
    const response = reportSchemaError(error);
    if (response) return response;
    throw error;
  }
  return NextResponse.json({ reports: rows });
}

export async function POST(request: Request) {
  let user;
  try { user = await requireUser(); }
  catch { return NextResponse.json({ error: "Войдите, чтобы отправить жалобу." }, { status: 401 }); }
  const body = await request.json().catch(() => null);
  const reviewId = typeof body?.reviewId === "string" ? body.reviewId.trim() : "";
  const reason = typeof body?.reason === "string" ? body.reason.trim() : "";
  const details = typeof body?.details === "string" ? body.details.trim() : "";
  if (!reviewId || !reasons.includes(reason) || details.length > 2000) {
    return NextResponse.json({ error: "Выберите причину и проверьте пояснение к жалобе." }, { status: 400 });
  }
  const { rows } = await query<{ id: string } & Record<string, unknown>>(
    "SELECT id FROM reviews WHERE id=$1 AND status='published'", [reviewId],
  );
  if (!rows.length) return NextResponse.json({ error: "Опубликованный отзыв не найден." }, { status: 404 });
  const id = randomUUID();
  try {
    await query(
      `INSERT INTO review_reports (id,review_id,user_id,reason,details)
       VALUES ($1,$2,$3,$4,$5)`,
      [id, reviewId, user.id, reason, details],
    );
  } catch (error) {
    const response = reportSchemaError(error);
    if (response) return response;
    throw error;
  }
  return NextResponse.json({ ok: true, id }, { status: 201 });
}
