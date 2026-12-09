import type { MetadataRoute } from "next";
import { catalogFromDatabase, carsFromDatabase } from "@/lib/server/cars";
import { genHref } from "@/lib/data";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [brands, cars] = await Promise.all([catalogFromDatabase(), carsFromDatabase()]);
  const staticPaths = ["", "/cars", "/reviews", "/compare", "/about", "/login", "/register"];
  const brandPaths = brands.flatMap((b) => [
    `/cars/${b.slug}`,
    ...b.models.map((m) => `/cars/${b.slug}/${m.slug}`),
  ]);
  const genPaths = cars.flatMap((c) => {
    const base = genHref(c.brand.slug, c.model.slug, c.gen.slug);
    return [base, `${base}/specifications`, `${base}/trims`, `${base}/problems`, `${base}/reviews`];
  });
  return [...staticPaths, ...brandPaths, ...genPaths].map((p) => ({ url: `${BASE}${p}` }));
}
