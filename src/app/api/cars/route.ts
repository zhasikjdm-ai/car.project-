import { NextResponse } from "next/server";
import { carsWithRatingsFromDatabase } from "@/lib/server/cars";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const search = (params.get("q") ?? "").trim().slice(0, 100).toLowerCase();
  const brand = (params.get("brand") ?? "").trim().slice(0, 60);
  const cars = await carsWithRatingsFromDatabase();
  const filtered = cars.filter((car) => {
    const matchesBrand = !brand || car.brand.slug === brand;
    const title = `${car.brand.name} ${car.model.name} ${car.gen.name}`.toLowerCase();
    return matchesBrand && (!search || title.includes(search));
  });
  return NextResponse.json({ cars: filtered });
}
