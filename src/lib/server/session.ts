import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import db from "@/lib/server/db";

const COOKIE = "carreview_session";
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export function issueSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString();
  db.prepare("INSERT INTO sessions (token_hash,user_id,expires_at) VALUES (?,?,?)").run(hash(token), userId, expiresAt);
  return { token, expiresAt };
}

export async function currentUser() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;
  const user = db.prepare(`SELECT users.id,users.name,users.email,users.role
    FROM sessions JOIN users ON users.id=sessions.user_id
    WHERE sessions.token_hash=? AND sessions.expires_at>?`).get(hash(token), new Date().toISOString());
  return (user as { id: string; name: string; email: string; role: string } | undefined) ?? null;
}

export async function requireUser() {
  const user = await currentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export { COOKIE, hash };
