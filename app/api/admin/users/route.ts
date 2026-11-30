import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser, hashPassword } from "@/lib/auth";

const ROLES = new Set(["ADMIN", "EDITOR", "MODERATOR"]);

export async function POST(request: Request) {
  const admin = await getSessionUser();
  if (!admin || admin.role !== "ADMIN") {
    return NextResponse.redirect(new URL("/admin/login", request.url), {
      status: 303,
    });
  }

  const form = await request.formData();
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const name = String(form.get("name") ?? "").trim();
  const password = String(form.get("password") ?? "");
  const role = String(form.get("role") ?? "EDITOR");

  if (
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) ||
    password.length < 10 ||
    !ROLES.has(role)
  ) {
    return NextResponse.redirect(
      new URL("/admin/utilisateurs?error=champs", request.url),
      { status: 303 },
    );
  }

  const existing = await db.orm.public.User.where({ email }).first();
  if (existing) {
    return NextResponse.redirect(
      new URL("/admin/utilisateurs?error=duplicate", request.url),
      { status: 303 },
    );
  }

  await db.orm.public.User.create({
    email,
    name: name.length > 0 ? name : null,
    password: hashPassword(password),
    role,
  });

  return NextResponse.redirect(
    new URL("/admin/utilisateurs?created=1", request.url),
    { status: 303 },
  );
}
