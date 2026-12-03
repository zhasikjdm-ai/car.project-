import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { query } from "@/lib/server/db";
import { COOKIE, issueSession } from "@/lib/server/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const { rows } = await query<{
    id: string;
    name: string;
    email: string;
    role: string;
    password_hash: string;
  } & Record<string, unknown>>(
    "SELECT id,name,email,role,password_hash FROM users WHERE email=$1",
    [email],
  );
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    return NextResponse.json({ error: "Неверная почта или пароль." }, { status: 401 });
  if (body?.role && body.role !== user.role)
    return NextResponse.json({ error: `Этот аккаунт относится к роли «${user.role}».` }, { status: 403 });
  const session = await issueSession(user.id);
  const response = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  response.cookies.set(COOKIE, session.token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: new Date(session.expiresAt) });
  return response;
}
