import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import {
  looksLikeHtml,
  sanitizeArticleHtml,
  stripHtml,
} from "@/lib/sanitize";

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) {
    return NextResponse.redirect(new URL("/admin/login", request.url), {
      status: 303,
    });
  }

  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  const rawDescription = String(form.get("description") ?? "").trim();
  const description = looksLikeHtml(rawDescription)
    ? sanitizeArticleHtml(rawDescription)
    : rawDescription;

  if (!id || stripHtml(description).length < 20) {
    return NextResponse.redirect(
      new URL(`/admin/pays/${id}/edit?error=champs`, request.url),
      { status: 303 },
    );
  }

  const country = await db.orm.public.Country.where({ id }).first();
  if (!country) {
    return NextResponse.redirect(new URL("/admin/pays", request.url), {
      status: 303,
    });
  }

  await db.orm.public.Country.where({ id }).update({ description });

  return NextResponse.redirect(
    new URL("/admin/pays?updated=1", request.url),
    { status: 303 },
  );
}
