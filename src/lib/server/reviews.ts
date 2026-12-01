import db from "@/lib/server/db";
import { avg, ratingLabels, type Ratings, type Review } from "@/lib/data";

type StoredReview = Omit<Review,"brand"|"model"|"generation"|"ratings"> & {
  brand: string; model: string; generation: string; ratings: string | Ratings;
};

function decode(row: StoredReview): Review {
  return { ...row, ratings: typeof row.ratings === "string" ? JSON.parse(row.ratings) as Ratings : row.ratings };
}

export function reviewsFromDatabase(brand: string, model: string, generation: string): Review[] {
  const carId = `${brand}/${model}/${generation}`;
  const rows = db.prepare(`SELECT id,author,date,ownership,mileage,year,trim,yearly_cost AS yearlyCost,
    ratings_json AS ratings,pros,cons,text,helpful,status,? AS brand,? AS model,? AS generation
    FROM reviews WHERE car_id=? AND status='published' ORDER BY date DESC`).all(brand,model,generation,carId) as StoredReview[];
  return rows.map(decode);
}

export function latestReviewsFromDatabase(limit = 3): Review[] {
  const rows = db.prepare(`SELECT reviews.id,author,date,ownership,mileage,year,trim,yearly_cost AS yearlyCost,
    ratings_json AS ratings,pros,cons,text,helpful,status,cars.brand,cars.model,cars.generation
    FROM reviews JOIN cars ON cars.id=reviews.car_id WHERE status='published' ORDER BY date DESC LIMIT ?`).all(limit) as StoredReview[];
  return rows.map(decode);
}

export function reviewFromDatabaseById(id: string): Review | undefined {
  const row = db.prepare(`SELECT reviews.id,author,date,ownership,mileage,year,trim,yearly_cost AS yearlyCost,
    ratings_json AS ratings,pros,cons,text,helpful,status,cars.brand,cars.model,cars.generation
    FROM reviews JOIN cars ON cars.id=reviews.car_id WHERE reviews.id=?`).get(id) as StoredReview | undefined;
  return row ? decode(row) : undefined;
}

export function summaryForReviews(list: Review[]) {
  if (!list.length) return null;
  const categories = {} as Ratings;
  (Object.keys(ratingLabels) as (keyof Ratings)[]).forEach((key) => {
    categories[key] = avg(list.map((review) => review.ratings[key]));
  });
  return { count: list.length, categories, overall: avg(Object.values(categories)) };
}
