import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { brands, reviews } from "@/lib/data";
import { carPhoto } from "@/lib/car-images";

const dataDir = path.join(process.cwd(), ".data");
mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, "carreview.sqlite"));
db.pragma("journal_mode = WAL");
db.pragma("foreign_keys = ON");
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'Пользователь', created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS cars (
    id TEXT PRIMARY KEY, brand TEXT NOT NULL, model TEXT NOT NULL, generation TEXT NOT NULL,
    title TEXT NOT NULL, year_from INTEGER NOT NULL, year_to INTEGER, body TEXT NOT NULL,
    description TEXT NOT NULL, image_url TEXT NOT NULL, specs_json TEXT NOT NULL,
    UNIQUE(brand, model, generation)
  );
  CREATE TABLE IF NOT EXISTS reviews (
    id TEXT PRIMARY KEY, car_id TEXT NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
    user_id TEXT REFERENCES users(id) ON DELETE SET NULL, author TEXT NOT NULL,
    date TEXT NOT NULL, ownership TEXT NOT NULL, mileage INTEGER NOT NULL, year INTEGER NOT NULL,
    trim TEXT NOT NULL, yearly_cost INTEGER NOT NULL, ratings_json TEXT NOT NULL,
    pros TEXT NOT NULL, cons TEXT NOT NULL, text TEXT NOT NULL,
    helpful INTEGER NOT NULL DEFAULT 0, status TEXT NOT NULL DEFAULT 'pending'
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS reviews_car_status_date ON reviews(car_id, status, date DESC);
`);

export const carImageUrl = (brand: string, model: string, generation: string) => {
  return carPhoto(`${brand}/${model}/${generation}`);
};

const carCount = (db.prepare("SELECT COUNT(*) AS n FROM cars").get() as { n: number }).n;
if (carCount === 0) {
  const insert = db.prepare(`INSERT INTO cars
    (id, brand, model, generation, title, year_from, year_to, body, description, image_url, specs_json)
    VALUES (@id,@brand,@model,@generation,@title,@yearFrom,@yearTo,@body,@description,@imageUrl,@specs)`);
  const insertMany = db.transaction(() => {
    for (const b of brands) for (const m of b.models) for (const g of m.generations) {
      insert.run({
        id: `${b.slug}/${m.slug}/${g.slug}`, brand: b.slug, model: m.slug, generation: g.slug,
        title: `${b.name} ${m.name} ${g.name}`, yearFrom: g.yearFrom, yearTo: g.yearTo,
        body: g.body, description: g.description, imageUrl: carImageUrl(b.slug, m.slug, g.slug),
        specs: JSON.stringify({ variants: g.variants, trims: g.trims, problems: g.problems }),
      });
    }
  });
  insertMany();
}

const reviewCount = (db.prepare("SELECT COUNT(*) AS n FROM reviews").get() as { n: number }).n;
if (reviewCount === 0) {
  const insert = db.prepare(`INSERT OR IGNORE INTO reviews
    (id,car_id,author,date,ownership,mileage,year,trim,yearly_cost,ratings_json,pros,cons,text,helpful,status)
    VALUES (@id,@carId,@author,@date,@ownership,@mileage,@year,@trim,@yearlyCost,@ratings,@pros,@cons,@text,@helpful,@status)`);
  const insertMany = db.transaction(() => reviews.forEach((r) => insert.run({
    ...r, carId: `${r.brand}/${r.model}/${r.generation}`, yearlyCost: r.yearlyCost,
    ratings: JSON.stringify(r.ratings),
  })));
  insertMany();
}

export default db;
