import bcrypt from "bcryptjs";
import { Pool } from "pg";

if (process.env.VERCEL === "1" || process.env.NODE_ENV === "production") {
  throw new Error("Demo accounts can only be seeded in local development.");
}
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required. Set a local PostgreSQL connection string.");
}
const databaseHost = new URL(process.env.DATABASE_URL).hostname;
if (!["localhost", "127.0.0.1", "::1", "[::1]"].includes(databaseHost)) {
  throw new Error("Demo accounts can only be seeded into a local PostgreSQL database.");
}
if (!process.env.DEMO_ACCOUNT_PASSWORD || process.env.DEMO_ACCOUNT_PASSWORD.length < 8) {
  throw new Error("Set DEMO_ACCOUNT_PASSWORD (at least 8 characters) in your local environment.");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
const users = [
  { id: "u3", name: "Данияр", email: "daniyar@example.com", role: "Пользователь" },
  { id: "u4", name: "Мадина", email: "madina@example.com", role: "Модератор" },
  { id: "u5", name: "Админ", email: "admin@example.com", role: "Администратор" },
];

try {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'Пользователь',
      created_at TIMESTAMPTZ NOT NULL
    )
  `);

  for (const user of users) {
    await pool.query(
      `INSERT INTO users (id,name,email,password_hash,role,created_at)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (email) DO UPDATE SET
         name=EXCLUDED.name, password_hash=EXCLUDED.password_hash, role=EXCLUDED.role`,
      [user.id, user.name, user.email, await bcrypt.hash(process.env.DEMO_ACCOUNT_PASSWORD, 12), user.role, new Date().toISOString()],
    );
  }

  console.log("Demo accounts seeded to PostgreSQL.");
} finally {
  await pool.end();
}
