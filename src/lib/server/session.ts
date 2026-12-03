import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { query } from "@/lib/server/db";
import type { Role } from "@/lib/data";

const COOKIE = "carreview_session";
const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export type SessionUser = { id: string; name: string; email: string; role: Role };

export async function issueSession(userId: string) {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString();
  await query("INSERT INTO sessions (token_hash,user_id,expires_at) VALUES ($1,$2,$3)", [hash(token), userId, expiresAt]);
  return { token, expiresAt };
}

export async function currentUser(): Promise<SessionUser | null> {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (!token) return null;

  const { rows } = await query<SessionUser & Record<string, unknown>>(
    `SELECT users.id, users.name, users.email, users.role
       FROM sessions JOIN users ON users.id=sessions.user_id
      WHERE sessions.token_hash=$1 AND sessions.expires_at>$2`,
    [hash(token), new Date().toISOString()],
  );
  return rows[0] ?? null;
}

export async function requireUser() {
  const user = await currentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  return user;
}

export { COOKIE, hash };
