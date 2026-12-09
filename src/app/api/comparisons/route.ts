import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { query } from "@/lib/server/db";
import { requireUser } from "@/lib/server/session";

export const runtime = "nodejs";

async function signedInUser() {
  try {
    return await requireUser();
  } catch {
    return null;
  }
}

export async function GET() {
  const user = await signedInUser();
  if (!user) return NextResponse.json({ error: "Войдите, чтобы открыть сохранённые сравнения." }, { status: 401 });
  const { rows } = await query<Record<string, unknown>>(
    `SELECT id, name, car_ids AS "carIds", created_at AS "createdAt"
       FROM saved_comparisons WHERE user_id=$1 ORDER BY created_at DESC`,
    [user.id],
  );
  return NextResponse.json({ comparisons: rows });
}

export async function POST(request: Request) {
  const user = await signedInUser();
  if (!user) return NextResponse.json({ error: "Войдите, чтобы сохранять сравнения." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim().slice(0, 80) : "";
  const carIds = Array.isArray(body?.carIds) && body.carIds.every((id: unknown) => typeof id === "string")
    ? [...new Set((body.carIds as string[]).map((id) => id.trim()).filter(Boolean))]
    : [];
  if (name.length < 2 || carIds.length < 2 || carIds.length > 3) {
    return NextResponse.json({ error: "Укажите название и выберите от двух до трёх разных автомобилей." }, { status: 400 });
  }

  const { rows: cars } = await query<{ id: string } & Record<string, unknown>>(
    "SELECT id FROM cars WHERE id = ANY($1::text[])",
    [carIds],
  );
  if (cars.length !== carIds.length) {
    return NextResponse.json({ error: "Один из выбранных автомобилей больше недоступен." }, { status: 400 });
  }

  const id = randomUUID();
  const { rows } = await query<Record<string, unknown>>(
    `INSERT INTO saved_comparisons (id,user_id,name,car_ids)
     VALUES ($1,$2,$3,$4::jsonb)
     RETURNING id, name, car_ids AS "carIds", created_at AS "createdAt"`,
    [id, user.id, name, JSON.stringify(carIds)],
  );
  return NextResponse.json({ comparison: rows[0] }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await signedInUser();
  if (!user) return NextResponse.json({ error: "Войдите, чтобы управлять сравнениями." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id.trim() : "";
  if (!id) return NextResponse.json({ error: "Не указано сравнение." }, { status: 400 });
  const result = await query("DELETE FROM saved_comparisons WHERE id=$1 AND user_id=$2", [id, user.id]);
  if (!result.rowCount) return NextResponse.json({ error: "Сравнение не найдено." }, { status: 404 });
  return NextResponse.json({ ok: true, id });
}
