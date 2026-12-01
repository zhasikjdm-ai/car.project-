import bcrypt from "bcryptjs";
import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import path from "node:path";

const dataDir = path.join(process.cwd(), ".data");
mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, "carreview.sqlite"));
db.exec(`CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'Пользователь', created_at TEXT NOT NULL
)`);
const users = [
  { id: "u3", name: "Данияр", email: "daniyar@example.com", password: "user12345", role: "Пользователь" },
  { id: "u4", name: "Мадина", email: "madina@example.com", password: "moder12345", role: "Модератор" },
  { id: "u5", name: "Админ", email: "admin@example.com", password: "admin12345", role: "Администратор" },
];
const insert = db.prepare(`INSERT OR IGNORE INTO users (id,name,email,password_hash,role,created_at)
  VALUES (?,?,?,?,?,?)`);
const seed = db.transaction(() => {
  for (const user of users) insert.run(user.id,user.name,user.email,bcrypt.hashSync(user.password,12),user.role,new Date().toISOString());
});
seed();
db.close();
console.log("SQLite база и демонстрационные аккаунты готовы.");
