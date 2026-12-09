import { NextResponse } from "next/server";
import { query } from "@/lib/server/db";
import { carsWithRatingsFromDatabase } from "@/lib/server/cars";
import { requireUser } from "@/lib/server/session";
import type { Body, Drive, Fuel, Transmission, Variant } from "@/lib/data";

export const runtime = "nodejs";
const bodies: Body[] = ["Седан", "Хэтчбек", "Кроссовер", "Универсал"];
const fuels: Fuel[] = ["Бензин", "Дизель", "Гибрид"];
const transmissions: Transmission[] = ["АКПП", "МКПП", "Вариатор", "Робот"];
const drives: Drive[] = ["Передний", "Задний", "Полный"];
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function isVariant(value: unknown): value is Variant {
  if (!value || typeof value !== "object") return false;
  const variant = value as Record<string, unknown>;
  return typeof variant.id === "string" && variant.id.length > 0 &&
    typeof variant.engine === "string" && variant.engine.length > 0 &&
    typeof variant.volume === "number" && Number.isFinite(variant.volume) && variant.volume > 0 &&
    typeof variant.power === "number" && Number.isFinite(variant.power) && variant.power > 0 &&
    fuels.includes(variant.fuel as Fuel) && transmissions.includes(variant.transmission as Transmission) && drives.includes(variant.drive as Drive) &&
    typeof variant.consumption === "number" && Number.isFinite(variant.consumption) && variant.consumption >= 0 &&
    typeof variant.acceleration === "number" && Number.isFinite(variant.acceleration) && variant.acceleration > 0 &&
    typeof variant.maxSpeed === "number" && Number.isFinite(variant.maxSpeed) && variant.maxSpeed > 0;
}

function readVariants(specs: Record<string, unknown>) {
  const variants = specs.variants ?? [];
  return Array.isArray(variants) && variants.every(isVariant) ? variants : null;
}

function specsWithoutVariants(specs: Record<string, unknown>) {
  const { variants: _variants, ...otherSpecs } = specs;
  return otherSpecs;
}

function isValidImageUrl(value: string) {
  if (!value) return true;
  try {
    const url = new URL(value);
    return url.protocol === "https:";
  } catch {
    return false;
  }
}

async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "Администратор") throw new Error("FORBIDDEN");
}

function errorResponse(error: unknown) {
  const status = error instanceof Error && error.message === "FORBIDDEN" ? 403 : 401;
  return NextResponse.json({ error: status === 403 ? "Недостаточно прав." : "Требуется вход в аккаунт." }, { status });
}

export async function GET() {
  try { await requireAdmin(); } catch (error) { return errorResponse(error); }
  return NextResponse.json({ cars: await carsWithRatingsFromDatabase() });
}

export async function POST(request: Request) {
  try { await requireAdmin(); } catch (error) { return errorResponse(error); }
  const body = await request.json().catch(() => null);
  const brand = typeof body?.brand === "string" ? body.brand.trim() : "";
  const model = typeof body?.model === "string" ? body.model.trim() : "";
  const generation = typeof body?.generation === "string" ? body.generation.trim() : "";
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const yearFrom = Number(body?.yearFrom);
  const yearTo = body?.yearTo === "" || body?.yearTo === null ? null : Number(body?.yearTo);
  const bodyType = body?.body as Body;
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  const imageUrl = typeof body?.imageUrl === "string" ? body.imageUrl.trim() : "";
  const specs = body?.specs && typeof body.specs === "object" && !Array.isArray(body.specs) ? body.specs : {};
  const variants = readVariants(specs);
  if (![brand, model, generation].every((slug) => slugPattern.test(slug)) || title.length < 3 || title.length > 180 ||
      !Number.isInteger(yearFrom) || yearFrom < 1885 || yearFrom > 2100 ||
      (yearTo !== null && (!Number.isInteger(yearTo) || yearTo < yearFrom || yearTo > 2100)) ||
      !bodies.includes(bodyType) || description.length > 5000 || imageUrl.length > 1000 || !isValidImageUrl(imageUrl) || !variants) {
    return NextResponse.json({ error: "Проверьте название, slugs, годы, кузов и версии двигателя. Для версии нужны объём и разгон 0–100." }, { status: 400 });
  }
  const id = `${brand}/${model}/${generation}`;
  const otherSpecs = specsWithoutVariants(specs);
  try {
    await query(
      `INSERT INTO cars (id,brand,model,generation,title,year_from,year_to,body,description,image_url,variants_json,specs_json)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11::jsonb,$12::jsonb)`,
      [id, brand, model, generation, title, yearFrom, yearTo, bodyType, description, imageUrl, JSON.stringify(variants), JSON.stringify(otherSpecs)],
    );
  } catch (error) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      return NextResponse.json({ error: "Автомобиль с такими slugs уже существует." }, { status: 409 });
    }
    throw error;
  }
  return NextResponse.json({ ok: true, id }, { status: 201 });
}

export async function PUT(request: Request) {
  try { await requireAdmin(); } catch (error) { return errorResponse(error); }
  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  const title = typeof body?.title === "string" ? body.title.trim() : "";
  const yearFrom = Number(body?.yearFrom);
  const yearTo = body?.yearTo === "" || body?.yearTo === null ? null : Number(body?.yearTo);
  const bodyType = body?.body as Body;
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  const imageUrl = typeof body?.imageUrl === "string" ? body.imageUrl.trim() : "";
  const specs = body?.specs && typeof body.specs === "object" && !Array.isArray(body.specs) ? body.specs : null;
  const variants = specs ? readVariants(specs) : null;
  if (!id || title.length < 3 || title.length > 180 || !Number.isInteger(yearFrom) || yearFrom < 1885 || yearFrom > 2100 ||
      (yearTo !== null && (!Number.isInteger(yearTo) || yearTo < yearFrom || yearTo > 2100)) || !bodies.includes(bodyType) ||
      description.length > 5000 || imageUrl.length > 1000 || !isValidImageUrl(imageUrl) || !specs || !variants) {
    return NextResponse.json({ error: "Проверьте поля автомобиля и версии двигателя. Для версии нужны объём и разгон 0–100." }, { status: 400 });
  }
  const otherSpecs = specsWithoutVariants(specs);
  const result = await query(
    `UPDATE cars SET title=$1,year_from=$2,year_to=$3,body=$4,description=$5,image_url=$6,
                     variants_json=$7::jsonb,specs_json=$8::jsonb WHERE id=$9`,
    [title, yearFrom, yearTo, bodyType, description, imageUrl, JSON.stringify(variants), JSON.stringify(otherSpecs), id],
  );
  if (!result.rowCount) return NextResponse.json({ error: "Автомобиль не найден." }, { status: 404 });
  return NextResponse.json({ ok: true, id });
}

export async function DELETE(request: Request) {
  try { await requireAdmin(); } catch (error) { return errorResponse(error); }
  const body = await request.json().catch(() => null);
  const id = typeof body?.id === "string" ? body.id : "";
  if (!id) return NextResponse.json({ error: "Не указан автомобиль." }, { status: 400 });
  const { rows } = await query<{ count: number | string } & Record<string, unknown>>(
    "SELECT COUNT(*) AS count FROM reviews WHERE car_id=$1", [id],
  );
  if (Number(rows[0]?.count ?? 0) > 0) {
    return NextResponse.json({ error: "У автомобиля есть отзывы. Удаление запрещено, чтобы не потерять связанные данные." }, { status: 409 });
  }
  const result = await query("DELETE FROM cars WHERE id=$1", [id]);
  if (!result.rowCount) return NextResponse.json({ error: "Автомобиль не найден." }, { status: 404 });
  return NextResponse.json({ ok: true, id });
}
