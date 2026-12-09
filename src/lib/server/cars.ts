import { query } from "@/lib/server/db";
import { ratingSummariesFromDatabase } from "@/lib/server/reviews";
import {
  brands as referenceBrands,
  getCar as getReferenceCar,
  type Body,
  type Brand,
  type CarEntry,
  type Generation,
  type Model,
  type Problem,
  type Trim,
  type Variant,
} from "@/lib/data";

type StoredCar = {
  id: string;
  brand: string;
  model: string;
  generation: string;
  title: string;
  yearFrom: number | string;
  yearTo: number | string | null;
  body: string;
  description: string;
  imageUrl: string;
  variants: unknown;
  specs: unknown;
};

type CarSpecs = {
  variants?: Variant[];
  trims?: Trim[];
  problems?: Problem[];
  meta?: {
    brandName?: string;
    brandCountry?: string;
    brandHue?: number;
    brandDescription?: string;
    modelName?: string;
    modelDescription?: string;
    generationName?: string;
  };
};

const keyOf = (brand: string, model: string, generation: string) => `${brand}/${model}/${generation}`;
const slugLabel = (value: string) => value.split(/[-_]+/).filter(Boolean).map((part) => part[0]?.toUpperCase() + part.slice(1)).join(" ");

function decodeSpecs(value: unknown): CarSpecs {
  if (typeof value === "string") {
    try { return JSON.parse(value) as CarSpecs; } catch { return {}; }
  }
  return value && typeof value === "object" ? value as CarSpecs : {};
}

function decodeVariants(value: unknown): Variant[] | undefined {
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      return Array.isArray(parsed) ? parsed as Variant[] : undefined;
    } catch {
      return undefined;
    }
  }
  return Array.isArray(value) ? value as Variant[] : undefined;
}

function mapCar(row: StoredCar): CarEntry {
  const base = getReferenceCar(row.brand, row.model, row.generation);
  const specs = decodeSpecs(row.specs);
  const variants = decodeVariants(row.variants) ?? specs.variants ?? base?.gen.variants ?? [];
  const meta = specs.meta ?? {};
  const brandName = meta.brandName ?? base?.brand.name ?? slugLabel(row.brand);
  const modelName = meta.modelName ?? base?.model.name ?? slugLabel(row.model);
  const generationName = meta.generationName ?? base?.gen.name ?? slugLabel(row.generation);
  const brand: Brand = {
    ...(base?.brand ?? { slug: row.brand, name: brandName, country: "—", hue: 210, description: "", models: [] }),
    slug: row.brand,
    name: brandName,
    country: meta.brandCountry ?? base?.brand.country ?? "—",
    hue: meta.brandHue ?? base?.brand.hue ?? 210,
    description: meta.brandDescription ?? base?.brand.description ?? "",
    models: [],
  };
  const model: Model = {
    ...(base?.model ?? { slug: row.model, name: modelName, description: "", generations: [] }),
    slug: row.model,
    name: modelName,
    description: meta.modelDescription ?? base?.model.description ?? "",
    generations: [],
  };
  const gen: Generation = {
    ...(base?.gen ?? {
      slug: row.generation,
      name: generationName,
      yearFrom: Number(row.yearFrom),
      yearTo: row.yearTo === null ? null : Number(row.yearTo),
      body: row.body as Body,
      description: row.description,
      variants: [],
      trims: [],
      problems: [],
    }),
    slug: row.generation,
    name: generationName,
    yearFrom: Number(row.yearFrom),
    yearTo: row.yearTo === null ? null : Number(row.yearTo),
    body: row.body as Body,
    description: row.description,
    variants,
    trims: specs.trims ?? base?.gen.trims ?? [],
    problems: specs.problems ?? base?.gen.problems ?? [],
  };
  return { brand, model, gen, title: row.title, imageUrl: row.imageUrl, specs: { ...specs, variants } as Record<string, unknown> };
}

export async function carsFromDatabase(): Promise<CarEntry[]> {
  const { rows } = await query<StoredCar & Record<string, unknown>>(
    `SELECT id, brand, model, generation, title, year_from AS "yearFrom", year_to AS "yearTo",
            body, description, image_url AS "imageUrl", variants_json AS variants, specs_json AS specs
       FROM cars
      ORDER BY brand, model, year_from DESC`,
  );
  return rows.map(mapCar);
}

export async function carsWithRatingsFromDatabase(): Promise<CarEntry[]> {
  const [cars, ratings] = await Promise.all([carsFromDatabase(), ratingSummariesFromDatabase()]);
  return cars.map((car) => ({
    ...car,
    rating: ratings.get(keyOf(car.brand.slug, car.model.slug, car.gen.slug)) ?? null,
  }));
}

export async function carFromDatabase(brand: string, model: string, generation: string): Promise<CarEntry | undefined> {
  const cars = await carsWithRatingsFromDatabase();
  return cars.find((car) => car.brand.slug === brand && car.model.slug === model && car.gen.slug === generation);
}

export async function catalogFromDatabase(): Promise<Brand[]> {
  const cars = await carsWithRatingsFromDatabase();
  const brandMap = new Map<string, Brand>();
  const modelMaps = new Map<string, Map<string, Model>>();

  for (const car of cars) {
    let brand = brandMap.get(car.brand.slug);
    if (!brand) {
      const base = referenceBrands.find((item) => item.slug === car.brand.slug);
      brand = { ...(base ?? {}), ...car.brand, slug: car.brand.slug, name: car.brand.name, models: [] };
      brandMap.set(brand.slug, brand);
      modelMaps.set(brand.slug, new Map());
    }

    const models = modelMaps.get(brand.slug)!;
    let model = models.get(car.model.slug);
    if (!model) {
      const base = referenceBrands.find((item) => item.slug === car.brand.slug)?.models.find((item) => item.slug === car.model.slug);
      model = { ...(base ?? {}), ...car.model, slug: car.model.slug, name: car.model.name, generations: [] };
      models.set(model.slug, model);
      brand.models.push(model);
    }
    model.generations.push(car.gen);
  }

  return [...brandMap.values()];
}

export async function brandFromDatabase(slug: string): Promise<Brand | undefined> {
  return (await catalogFromDatabase()).find((brand) => brand.slug === slug);
}

export async function modelFromDatabase(brandSlug: string, modelSlug: string): Promise<{ brand: Brand; model: Model } | undefined> {
  const brand = await brandFromDatabase(brandSlug);
  const model = brand?.models.find((item) => item.slug === modelSlug);
  return brand && model ? { brand, model } : undefined;
}
