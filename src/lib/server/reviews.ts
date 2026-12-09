import { query } from "@/lib/server/db";
import { avg, ratingLabels, type Ratings, type Review } from "@/lib/data";

type StoredReview = Record<string, unknown> & Omit<Review, "brand" | "model" | "generation" | "ratings"> & {
  brand: string;
  model: string;
  generation: string;
  ratings: string | Ratings;
};

function decode(row: StoredReview): Review {
  return {
    ...row,
    ratings: typeof row.ratings === "string" ? (JSON.parse(row.ratings) as Ratings) : row.ratings,
  };
}

export async function reviewsFromDatabase(brand: string, model: string, generation: string): Promise<Review[]> {
  const carId = `${brand}/${model}/${generation}`;
  const { rows } = await query<StoredReview>(
    `SELECT reviews.id, reviews.author, reviews.date, reviews.ownership, reviews.mileage, reviews.year, reviews.trim,
            reviews.yearly_cost AS "yearlyCost", reviews.ratings_json AS ratings, reviews.pros, reviews.cons,
            reviews.text, reviews.helpful, reviews.status, cars.title AS "carTitle",
            $1 AS brand, $2 AS model, $3 AS generation
       FROM reviews JOIN cars ON cars.id=reviews.car_id
      WHERE reviews.car_id=$4 AND reviews.status='published'
      ORDER BY reviews.date DESC`,
    [brand, model, generation, carId],
  );
  return rows.map(decode);
}

export async function latestReviewsFromDatabase(limit = 3): Promise<Review[]> {
  const { rows } = await query<StoredReview>(
    `SELECT reviews.id, reviews.author, reviews.date, reviews.ownership, reviews.mileage, reviews.year,
            reviews.trim, reviews.yearly_cost AS "yearlyCost", reviews.ratings_json AS ratings,
            reviews.pros, reviews.cons, reviews.text, reviews.helpful, reviews.status,
            cars.brand, cars.model, cars.generation, cars.title AS "carTitle"
       FROM reviews JOIN cars ON cars.id=reviews.car_id
      WHERE reviews.status='published'
      ORDER BY reviews.date DESC
      LIMIT $1`,
    [limit],
  );
  return rows.map(decode);
}

export async function publishedReviewsFromDatabase(): Promise<Review[]> {
  const { rows } = await query<StoredReview>(
    `SELECT reviews.id, reviews.author, reviews.date, reviews.ownership, reviews.mileage, reviews.year,
            reviews.trim, reviews.yearly_cost AS "yearlyCost", reviews.ratings_json AS ratings,
            reviews.pros, reviews.cons, reviews.text, reviews.helpful, reviews.status,
            cars.brand, cars.model, cars.generation, cars.title AS "carTitle"
       FROM reviews JOIN cars ON cars.id=reviews.car_id
      WHERE reviews.status='published'
      ORDER BY reviews.date DESC`,
  );
  return rows.map(decode);
}

export async function reviewFromDatabaseById(id: string): Promise<Review | undefined> {
  const { rows } = await query<StoredReview>(
    `SELECT reviews.id, reviews.author, reviews.date, reviews.ownership, reviews.mileage, reviews.year,
            reviews.trim, reviews.yearly_cost AS "yearlyCost", reviews.ratings_json AS ratings,
            reviews.pros, reviews.cons, reviews.text, reviews.helpful, reviews.status,
            cars.brand, cars.model, cars.generation, cars.title AS "carTitle"
       FROM reviews JOIN cars ON cars.id=reviews.car_id
      WHERE reviews.id=$1`,
    [id],
  );
  return rows[0] ? decode(rows[0]) : undefined;
}

export function summaryForReviews(list: Review[]) {
  if (!list.length) return null;
  const categories = {} as Ratings;
  (Object.keys(ratingLabels) as (keyof Ratings)[]).forEach((key) => {
    categories[key] = avg(list.map((review) => review.ratings[key]));
  });
  return { count: list.length, categories, overall: avg(Object.values(categories)) };
}

export async function ratingSummariesFromDatabase() {
  const { rows } = await query<{
    brand: string;
    model: string;
    generation: string;
    ratings: string | Ratings;
  } & Record<string, unknown>>(
    `SELECT cars.brand, cars.model, cars.generation, reviews.ratings_json AS ratings
       FROM reviews JOIN cars ON cars.id=reviews.car_id
      WHERE reviews.status='published'`,
  );
  const grouped = new Map<string, Ratings[]>();
  for (const row of rows) {
    const key = `${row.brand}/${row.model}/${row.generation}`;
    const ratings = typeof row.ratings === "string" ? JSON.parse(row.ratings) as Ratings : row.ratings;
    grouped.set(key, [...(grouped.get(key) ?? []), ratings]);
  }

  const summaries = new Map<string, NonNullable<ReturnType<typeof summaryForReviews>>>();
  for (const [key, ratings] of grouped) {
    const categories = {} as Ratings;
    (Object.keys(ratingLabels) as (keyof Ratings)[]).forEach((category) => {
      categories[category] = avg(ratings.map((item) => item[category]));
    });
    summaries.set(key, { count: ratings.length, categories, overall: avg(Object.values(categories)) });
  }
  return summaries;
}
