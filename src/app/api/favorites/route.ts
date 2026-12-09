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
  if (!user) return NextResponse.json({ error: "Войдите, чтобы открыть избранное." }, { status: 401 });
  const { rows } = await query<{ carId: string } & Record<string, unknown>>(
    `SELECT car_id AS "carId" FROM user_favorites WHERE user_id=$1 ORDER BY created_at DESC`,
    [user.id],
  );
  return NextResponse.json({ carIds: rows.map((row) => row.carId) });
}

export async function POST(request: Request) {
  const user = await signedInUser();
  if (!user) return NextResponse.json({ error: "Войдите, чтобы сохранять автомобили." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const carId = typeof body?.carId === "string" ? body.carId.trim() : "";
  if (!carId) return NextResponse.json({ error: "Не указан автомобиль." }, { status: 400 });

  const { rows: cars } = await query<{ id: string } & Record<string, unknown>>(
    "SELECT id FROM cars WHERE id=$1 LIMIT 1",
    [carId],
  );
  if (!cars.length) return NextResponse.json({ error: "Автомобиль не найден." }, { status: 404 });

  await query(
    `INSERT INTO user_favorites (user_id,car_id) VALUES ($1,$2)
     ON CONFLICT (user_id,car_id) DO NOTHING`,
    [user.id, carId],
  );
  return NextResponse.json({ ok: true, carId }, { status: 201 });
}

export async function DELETE(request: Request) {
  const user = await signedInUser();
  if (!user) return NextResponse.json({ error: "Войдите, чтобы управлять избранным." }, { status: 401 });
  const body = await request.json().catch(() => null);
  const carId = typeof body?.carId === "string" ? body.carId.trim() : "";
  if (!carId) return NextResponse.json({ error: "Не указан автомобиль." }, { status: 400 });
  await query("DELETE FROM user_favorites WHERE user_id=$1 AND car_id=$2", [user.id, carId]);
  return NextResponse.json({ ok: true, carId });
}
