import { NextResponse } from "next/server";
import db from "@/lib/server/db";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const search = (params.get("q") ?? "").trim().slice(0, 100);
  const brand = (params.get("brand") ?? "").trim().slice(0, 60);
  const rows = db.prepare(`SELECT id,brand,model,generation,title,year_from AS yearFrom,
    year_to AS yearTo,body,description,image_url AS imageUrl,specs_json AS specs
    FROM cars WHERE (?='' OR brand=?) AND (?='' OR title LIKE ?)
    ORDER BY brand,model,year_from DESC`).all(brand,brand,search,`%${search}%`) as Array<Record<string, unknown>>;
  return NextResponse.json({ cars: rows.map(({ specs, ...car }) => ({ ...car, specs: JSON.parse(String(specs)) })) });
}
