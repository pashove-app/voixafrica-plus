import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  createSessionToken,
  verifyPassword,
} from "@/lib/auth";

export async function POST(request: Request) {
  const form = await request.formData();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");

  const user = email ? await db.orm.public.User.where({ email }).first() : null;

  const allowed =
    user !== null &&
    (user.role === "ADMIN" || user.role === "EDITOR") &&
    verifyPassword(password, user.password);

  if (!allowed || !user) {
    return NextResponse.redirect(
      new URL("/admin/login?error=1", request.url),
      { status: 303 },
    );
  }

  const response = NextResponse.redirect(new URL("/admin", request.url), {
    status: 303,
  });
  response.cookies.set(SESSION_COOKIE, createSessionToken(user.id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });

  return response;
}
