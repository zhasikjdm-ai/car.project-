import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import db from "@/lib/server/db";
import { COOKIE, issueSession } from "@/lib/server/session";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body?.password === "string" ? body.password : "";
  const user = db.prepare("SELECT id,name,email,role,password_hash FROM users WHERE email=?").get(email) as
    { id: string; name: string; email: string; role: string; password_hash: string } | undefined;
  if (!user || !(await bcrypt.compare(password, user.password_hash)))
    return NextResponse.json({ error: "Неверная почта или пароль." }, { status: 401 });
  if (body?.role && body.role !== user.role)
    return NextResponse.json({ error: `Этот аккаунт относится к роли «${user.role}».` }, { status: 403 });
  const session = issueSession(user.id);
  const response = NextResponse.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  response.cookies.set(COOKIE, session.token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: new Date(session.expiresAt) });
  return response;
}
