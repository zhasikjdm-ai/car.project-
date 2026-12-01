import type { MetadataRoute } from "next";
import { allCars, brands, genHref } from "@/lib/data";

const BASE = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPaths = ["", "/cars", "/compare", "/about", "/login", "/register"];
  const brandPaths = brands.flatMap((b) => [
    `/cars/${b.slug}`,
    ...b.models.map((m) => `/cars/${b.slug}/${m.slug}`),
  ]);
  const genPaths = allCars().flatMap((c) => {
    const base = genHref(c.brand.slug, c.model.slug, c.gen.slug);
    return [base, `${base}/reviews`, `${base}/problems`];
  });
  return [...staticPaths, ...brandPaths, ...genPaths].map((p) => ({ url: `${BASE}${p}` }));
}
