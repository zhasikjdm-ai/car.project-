import { NextResponse } from "next/server";
import { query } from "@/lib/server/db";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const search = (params.get("q") ?? "").trim().slice(0, 100);
  const brand = (params.get("brand") ?? "").trim().slice(0, 60);
  const { rows } = await query<Record<string, unknown>>(
    `SELECT id, brand, model, generation, title, year_from AS "yearFrom",
            year_to AS "yearTo", body, description, image_url AS "imageUrl", specs_json AS specs
       FROM cars
      WHERE ($1='' OR brand=$2) AND ($3='' OR title ILIKE $4)
      ORDER BY brand, model, year_from DESC`,
    [brand, brand, search, `%${search}%`],
  );
  return NextResponse.json({
    cars: rows.map(({ specs, ...car }) => ({
      ...car,
      specs: typeof specs === "string" ? JSON.parse(specs) : specs,
    })),
  });
}
