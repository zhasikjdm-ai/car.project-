import bcrypt from "bcryptjs";
import { Pool } from "pg";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required. Copy .env.example to .env.local and set a PostgreSQL connection string.");
}

const pool = new Pool({ connectionString: process.env.DATABASE_URL, max: 1 });
const users = [
  { id: "u3", name: "Данияр", email: "daniyar@example.com", password: "user12345", role: "Пользователь" },
  { id: "u4", name: "Мадина", email: "madina@example.com", password: "moder12345", role: "Модератор" },
  { id: "u5", name: "Админ", email: "admin@example.com", password: "admin12345", role: "Администратор" },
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
       ON CONFLICT (email) DO NOTHING`,
      [user.id, user.name, user.email, await bcrypt.hash(user.password, 12), user.role, new Date().toISOString()],
    );
  }

  console.log("Demo accounts seeded to PostgreSQL.");
} finally {
  await pool.end();
}
