import { NextResponse } from "next/server";
import { query } from "@/lib/server/db";
import { requireUser } from "@/lib/server/session";

export const runtime = "nodejs";

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  let user;
  try { user = await requireUser(); }
  catch { return NextResponse.json({ error: "Требуется вход в аккаунт." }, { status: 401 }); }
  const { id } = await context.params;
  const { rows: existingRows } = await query<{ userId: string | null; status: string } & Record<string, unknown>>(
    'SELECT user_id AS "userId", status FROM reviews WHERE id=$1',
    [id],
  );
  const existing = existingRows[0];
  if (!existing) return NextResponse.json({ error: "Отзыв не найден." }, { status: 404 });
  if (user.role !== "Администратор" && existing.userId !== user.id)
    return NextResponse.json({ error: "Можно редактировать только собственный отзыв." }, { status: 403 });
  const body = await request.json().catch(() => null);
  const carId = typeof body?.carId === "string" ? body.carId : "";
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  const pros = typeof body?.pros === "string" ? body.pros.trim() : "";
  const cons = typeof body?.cons === "string" ? body.cons.trim() : "";
  const ratings = body?.ratings;
  const keys = ["reliability","comfort","dynamics","economy","service"];
  const { rows: cars } = await query<{ id: string } & Record<string, unknown>>(
    "SELECT id FROM cars WHERE id=$1 LIMIT 1",
    [carId],
  );
  if (!cars.length || text.length < 20 || text.length > 10000 ||
      !ratings || keys.some((key) => !Number.isInteger(ratings[key]) || ratings[key] < 1 || ratings[key] > 5))
    return NextResponse.json({ error: "Проверьте автомобиль, оценки и текст отзыва." }, { status: 400 });
  const status = user.role === "Администратор" ? existing.status : existing.status === "published" ? "pending" : existing.status;
  await query(
    `UPDATE reviews
        SET car_id=$1, ownership=$2, mileage=$3, year=$4, trim=$5, yearly_cost=$6,
            ratings_json=$7::jsonb, pros=$8, cons=$9, text=$10, status=$11
      WHERE id=$12`,
    [
      carId,
      String(body.ownership ?? "").slice(0, 80),
      Math.max(0, Number(body.mileage) || 0),
      Math.min(2100, Math.max(1900, Number(body.year) || new Date().getFullYear())),
      String(body.trim ?? "").slice(0, 100),
      Math.max(0, Number(body.yearlyCost) || 0),
      JSON.stringify(ratings),
      pros,
      cons,
      text,
      status,
      id,
    ],
  );
  return NextResponse.json({ id,status });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  let user;
  try { user = await requireUser(); }
  catch { return NextResponse.json({ error: "Требуется вход в аккаунт." }, { status: 401 }); }
  if (user.role !== "Администратор" && user.role !== "Модератор")
    return NextResponse.json({ error: "Недостаточно прав." }, { status: 403 });
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const status = body?.status;
  if (!["published","hidden","pending"].includes(status))
    return NextResponse.json({ error: "Неизвестный статус отзыва." }, { status: 400 });
  const result = await query("UPDATE reviews SET status=$1 WHERE id=$2", [status, id]);
  if (!result.rowCount) return NextResponse.json({ error: "Отзыв не найден." }, { status: 404 });
  return NextResponse.json({ ok: true, id, status });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  let user;
  try { user = await requireUser(); }
  catch { return NextResponse.json({ error: "Требуется вход в аккаунт." }, { status: 401 }); }
  if (user.role !== "Администратор") return NextResponse.json({ error: "Удалять отзывы может только администратор." }, { status: 403 });
  const { id } = await context.params;
  const result = await query("DELETE FROM reviews WHERE id=$1", [id]);
  if (!result.rowCount) return NextResponse.json({ error: "Отзыв не найден." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
