import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { randomUUID } from "node:crypto";
import { query } from "@/lib/server/db";
import { COOKIE, issueSession } from "@/lib/server/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  if (name.length < 2 || name.length > 80 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 8 || password.length > 200)
    return NextResponse.json({ error: "Проверьте имя, электронную почту и пароль (не короче 8 символов)." }, { status: 400 });
  const id = randomUUID();
  const { rows } = await query<{ id: string } & Record<string, unknown>>(
    `INSERT INTO users (id,name,email,password_hash,role,created_at)
     VALUES ($1,$2,$3,$4,$5,$6)
     ON CONFLICT (email) DO NOTHING
     RETURNING id`,
    [id, name, email, await bcrypt.hash(password, 12), "Пользователь", new Date().toISOString()],
  );
  if (!rows.length) return NextResponse.json({ error: "Аккаунт с такой почтой уже существует." }, { status: 409 });
  const session = await issueSession(id);
  const response = NextResponse.json({ user: { id, name, email, role: "Пользователь" } }, { status: 201 });
  response.cookies.set(COOKIE, session.token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: new Date(session.expiresAt) });
  return response;
}
