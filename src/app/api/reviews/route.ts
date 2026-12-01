import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import db from "@/lib/server/db";
import { currentUser, requireUser } from "@/lib/server/session";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const carId = (params.get("carId") ?? "").trim();
  const viewer = await currentUser();
  const canReviewAll = viewer?.role === "Администратор" || viewer?.role === "Модератор";
  const mine = params.get("mine") === "1";
  if (mine && !viewer) return NextResponse.json({ error:"Требуется вход в аккаунт." },{status:401});
  const visibility = mine ? "user_id = ?" : canReviewAll ? "1=1" : "status='published'";
  const visibilityArgs = mine ? [viewer!.id] : [];
  const rows = db.prepare(`SELECT id,car_id AS carId,user_id AS userId,author,date,ownership,mileage,year,
    trim,yearly_cost AS yearlyCost,ratings_json AS ratings,pros,cons,text,helpful,status
    FROM reviews WHERE (?='' OR car_id=?) AND ${visibility} ORDER BY date DESC`).all(carId,carId,...visibilityArgs) as Array<Record<string, unknown>>;
  return NextResponse.json({ reviews: rows.map(({ ratings, ...review }) => ({ ...review, ratings: JSON.parse(String(ratings)) })) });
}

export async function POST(request: Request) {
  let user;
  try { user = await requireUser(); }
  catch { return NextResponse.json({ error: "Войдите, чтобы отправить отзыв." }, { status: 401 }); }
  const body = await request.json().catch(() => null);
  const carId = typeof body?.carId === "string" ? body.carId : "";
  const text = typeof body?.text === "string" ? body.text.trim() : "";
  const pros = typeof body?.pros === "string" ? body.pros.trim() : "";
  const cons = typeof body?.cons === "string" ? body.cons.trim() : "";
  const ratings = body?.ratings;
  if (!db.prepare("SELECT 1 FROM cars WHERE id=?").get(carId) || text.length < 20 || text.length > 10000 || pros.length > 2000 || cons.length > 2000)
    return NextResponse.json({ error: "Проверьте автомобиль и текст отзыва (от 20 символов)." }, { status: 400 });
  const categories = ["reliability","comfort","dynamics","economy","service"];
  if (!ratings || categories.some((key) => !Number.isInteger(ratings[key]) || ratings[key] < 1 || ratings[key] > 5))
    return NextResponse.json({ error: "Для каждой категории нужна оценка от 1 до 5." }, { status: 400 });
  const id = randomUUID();
  db.prepare(`INSERT INTO reviews (id,car_id,user_id,author,date,ownership,mileage,year,trim,yearly_cost,ratings_json,pros,cons,text,status)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(id,carId,user.id,user.name,new Date().toISOString().slice(0,10),
    String(body.ownership ?? "").slice(0,80),Math.max(0,Number(body.mileage)||0),Math.min(2100,Math.max(1900,Number(body.year)||new Date().getFullYear())),
    String(body.trim ?? "").slice(0,100),Math.max(0,Number(body.yearlyCost)||0),JSON.stringify(ratings),pros,cons,text,"pending");
  return NextResponse.json({ id, status: "pending", message: "Отзыв отправлен на проверку." }, { status: 201 });
}
