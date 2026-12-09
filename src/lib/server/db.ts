import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from "pg";
import { brands, reviews } from "@/lib/data";
import { carPhoto } from "@/lib/car-images";

type DatabaseGlobal = typeof globalThis & {
  __carreviewPool?: Pool;
  __carreviewDatabaseReady?: Promise<void>;
};

const globalForDatabase = globalThis as DatabaseGlobal;

function getPool() {
  const connectionString =
    process.env.DATABASE_URL?.trim() ||
    process.env.POSTGRES_URL?.trim() ||
    process.env.POSTGRES_PRISMA_URL?.trim();
  if (!connectionString) {
    throw new Error(
      "Database connection is missing. Set DATABASE_URL, POSTGRES_URL, or POSTGRES_PRISMA_URL in the Production environment.",
    );
  }

  if (!globalForDatabase.__carreviewPool) {
    globalForDatabase.__carreviewPool = new Pool({
      connectionString,
      max: Number(process.env.PG_POOL_MAX) || 3,
      connectionTimeoutMillis: 10_000,
      idleTimeoutMillis: 10_000,
    });
  }

  return globalForDatabase.__carreviewPool;
}

async function initializeDatabase() {
  const client = await getPool().connect();

  try {
    await client.query("BEGIN");
    await client.query(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL UNIQUE,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'Пользователь',
        created_at TIMESTAMPTZ NOT NULL
      );
      CREATE TABLE IF NOT EXISTS cars (
        id TEXT PRIMARY KEY,
        brand TEXT NOT NULL,
        model TEXT NOT NULL,
        generation TEXT NOT NULL,
        title TEXT NOT NULL,
        year_from INTEGER NOT NULL,
        year_to INTEGER,
        body TEXT NOT NULL,
        description TEXT NOT NULL,
        image_url TEXT NOT NULL,
        variants_json JSONB NOT NULL DEFAULT '[]'::jsonb,
        specs_json JSONB NOT NULL,
        UNIQUE (brand, model, generation)
      );
      CREATE TABLE IF NOT EXISTS reviews (
        id TEXT PRIMARY KEY,
        car_id TEXT NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
        user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
        author TEXT NOT NULL,
        date TEXT NOT NULL,
        ownership TEXT NOT NULL,
        mileage INTEGER NOT NULL,
        year INTEGER NOT NULL,
        trim TEXT NOT NULL,
        yearly_cost INTEGER NOT NULL,
        ratings_json JSONB NOT NULL,
        pros TEXT NOT NULL,
        cons TEXT NOT NULL,
        text TEXT NOT NULL,
        helpful INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'pending'
      );
      CREATE TABLE IF NOT EXISTS sessions (
        token_hash TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        expires_at TIMESTAMPTZ NOT NULL
      );
      CREATE TABLE IF NOT EXISTS user_favorites (
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        car_id TEXT NOT NULL REFERENCES cars(id) ON DELETE CASCADE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        PRIMARY KEY (user_id, car_id)
      );
      CREATE TABLE IF NOT EXISTS saved_comparisons (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        name TEXT NOT NULL,
        car_ids JSONB NOT NULL CHECK (jsonb_typeof(car_ids) = 'array'),
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS reviews_car_status_date
        ON reviews (car_id, status, date DESC);
      CREATE INDEX IF NOT EXISTS saved_comparisons_user_created
        ON saved_comparisons (user_id, created_at DESC);
    `);
    await client.query(`
      ALTER TABLE cars ADD COLUMN IF NOT EXISTS variants_json JSONB NOT NULL DEFAULT '[]'::jsonb;
      UPDATE cars
         SET variants_json = COALESCE(specs_json->'variants', '[]'::jsonb)
       WHERE variants_json = '[]'::jsonb
         AND jsonb_typeof(specs_json->'variants') = 'array';
    `);

    const carCount = Number((await client.query("SELECT COUNT(*) AS count FROM cars")).rows[0]?.count ?? 0);
    if (carCount === 0) {
      const cars = brands.flatMap((brand) =>
        brand.models.flatMap((model) =>
          model.generations.map((generation) => ({ brand, model, generation })),
        ),
      );
      const values: Array<string | number | null> = [];
      const valueGroups = cars.map(({ brand, model, generation }, index) => {
        const offset = index * 12;
        values.push(
          `${brand.slug}/${model.slug}/${generation.slug}`,
          brand.slug,
          model.slug,
          generation.slug,
          `${brand.name} ${model.name} ${generation.name}`,
          generation.yearFrom,
          generation.yearTo,
          generation.body,
          generation.description,
          carPhoto(`${brand.slug}/${model.slug}/${generation.slug}`),
          JSON.stringify(generation.variants),
          JSON.stringify({ trims: generation.trims, problems: generation.problems }),
        );
        return `($${offset + 1},$${offset + 2},$${offset + 3},$${offset + 4},$${offset + 5},$${offset + 6},$${offset + 7},$${offset + 8},$${offset + 9},$${offset + 10},$${offset + 11}::jsonb,$${offset + 12}::jsonb)`;
      });

      if (valueGroups.length) {
        await client.query(
          `INSERT INTO cars
            (id, brand, model, generation, title, year_from, year_to, body, description, image_url, variants_json, specs_json)
           VALUES ${valueGroups.join(",")}
           ON CONFLICT (id) DO NOTHING`,
          values,
        );
      }
    }

    const reviewCount = Number((await client.query("SELECT COUNT(*) AS count FROM reviews")).rows[0]?.count ?? 0);
    if (reviewCount === 0) {
      const values: Array<string | number> = [];
      const valueGroups = reviews.map((review, index) => {
        const offset = index * 15;
        values.push(
          review.id,
          `${review.brand}/${review.model}/${review.generation}`,
          review.author,
          review.date,
          review.ownership,
          review.mileage,
          review.year,
          review.trim,
          review.yearlyCost,
          JSON.stringify(review.ratings),
          review.pros,
          review.cons,
          review.text,
          review.helpful,
          review.status,
        );
        return `($${offset + 1},$${offset + 2},$${offset + 3},$${offset + 4},$${offset + 5},$${offset + 6},$${offset + 7},$${offset + 8},$${offset + 9},$${offset + 10}::jsonb,$${offset + 11},$${offset + 12},$${offset + 13},$${offset + 14},$${offset + 15})`;
      });

      if (valueGroups.length) {
        await client.query(
          `INSERT INTO reviews
            (id, car_id, author, date, ownership, mileage, year, trim, yearly_cost, ratings_json, pros, cons, text, helpful, status)
           VALUES ${valueGroups.join(",")}
           ON CONFLICT (id) DO NOTHING`,
          values,
        );
      }
    }

    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

export async function ensureDatabase() {
  if (!globalForDatabase.__carreviewDatabaseReady) {
    globalForDatabase.__carreviewDatabaseReady = initializeDatabase().catch((error) => {
      globalForDatabase.__carreviewDatabaseReady = undefined;
      throw error;
    });
  }

  await globalForDatabase.__carreviewDatabaseReady;
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  values: unknown[] = [],
): Promise<QueryResult<T>> {
  await ensureDatabase();
  return getPool().query<T>(text, values as never[]);
}

export async function withTransaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T> {
  await ensureDatabase();
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}
