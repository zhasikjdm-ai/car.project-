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
    `SELECT id, author, date, ownership, mileage, year, trim,
            yearly_cost AS "yearlyCost", ratings_json AS ratings, pros, cons, text, helpful, status,
            $1 AS brand, $2 AS model, $3 AS generation
       FROM reviews
      WHERE car_id=$4 AND status='published'
      ORDER BY date DESC`,
    [brand, model, generation, carId],
  );
  return rows.map(decode);
}

export async function latestReviewsFromDatabase(limit = 3): Promise<Review[]> {
  const { rows } = await query<StoredReview>(
    `SELECT reviews.id, reviews.author, reviews.date, reviews.ownership, reviews.mileage, reviews.year,
            reviews.trim, reviews.yearly_cost AS "yearlyCost", reviews.ratings_json AS ratings,
            reviews.pros, reviews.cons, reviews.text, reviews.helpful, reviews.status,
            cars.brand, cars.model, cars.generation
       FROM reviews JOIN cars ON cars.id=reviews.car_id
      WHERE reviews.status='published'
      ORDER BY reviews.date DESC
      LIMIT $1`,
    [limit],
  );
  return rows.map(decode);
}

export async function reviewFromDatabaseById(id: string): Promise<Review | undefined> {
  const { rows } = await query<StoredReview>(
    `SELECT reviews.id, reviews.author, reviews.date, reviews.ownership, reviews.mileage, reviews.year,
            reviews.trim, reviews.yearly_cost AS "yearlyCost", reviews.ratings_json AS ratings,
            reviews.pros, reviews.cons, reviews.text, reviews.helpful, reviews.status,
            cars.brand, cars.model, cars.generation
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
