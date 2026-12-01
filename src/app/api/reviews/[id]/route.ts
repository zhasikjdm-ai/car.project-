import { NextResponse } from "next/server";
import db from "@/lib/server/db";
import { requireUser } from "@/lib/server/session";

export const runtime = "nodejs";

export async function PUT(request: Request, context: { params: Promise<{ id: string }> }) {
  let user;
  try { user = await requireUser(); }
  catch { return NextResponse.json({ error: "Требуется вход в аккаунт." }, { status: 401 }); }
  const { id } = await context.params;
  const existing = db.prepare("SELECT user_id AS userId,status FROM reviews WHERE id=?").get(id) as { userId: string | null; status: string } | undefined;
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
  if (!db.prepare("SELECT 1 FROM cars WHERE id=?").get(carId) || text.length < 20 || text.length > 10000 ||
      !ratings || keys.some((key) => !Number.isInteger(ratings[key]) || ratings[key] < 1 || ratings[key] > 5))
    return NextResponse.json({ error: "Проверьте автомобиль, оценки и текст отзыва." }, { status: 400 });
  const status = user.role === "Администратор" ? existing.status : existing.status === "published" ? "pending" : existing.status;
  db.prepare(`UPDATE reviews SET car_id=?,ownership=?,mileage=?,year=?,trim=?,yearly_cost=?,ratings_json=?,pros=?,cons=?,text=?,status=? WHERE id=?`)
    .run(carId,String(body.ownership ?? "").slice(0,80),Math.max(0,Number(body.mileage)||0),Math.min(2100,Math.max(1900,Number(body.year)||new Date().getFullYear())),
      String(body.trim ?? "").slice(0,100),Math.max(0,Number(body.yearlyCost)||0),JSON.stringify(ratings),pros,cons,text,status,id);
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
  const result = db.prepare("UPDATE reviews SET status=? WHERE id=?").run(status,id);
  if (!result.changes) return NextResponse.json({ error: "Отзыв не найден." }, { status: 404 });
  return NextResponse.json({ ok: true, id, status });
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  let user;
  try { user = await requireUser(); }
  catch { return NextResponse.json({ error: "Требуется вход в аккаунт." }, { status: 401 }); }
  if (user.role !== "Администратор") return NextResponse.json({ error: "Удалять отзывы может только администратор." }, { status: 403 });
  const { id } = await context.params;
  const result = db.prepare("DELETE FROM reviews WHERE id=?").run(id);
  if (!result.changes) return NextResponse.json({ error: "Отзыв не найден." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
