import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

const ALLOWED = new Set(["SUBMITTED", "NOMINEE", "REJECTED"]);

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) {
    return NextResponse.redirect(new URL("/admin/login", request.url), {
      status: 303,
    });
  }

  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  const status = String(form.get("status") ?? "");

  if (!id || !ALLOWED.has(status)) {
    return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
  }

  await db.orm.public.HonorsSubmission.where({ id }).update({ status });

  return NextResponse.redirect(
    new URL("/admin/honors?updated=1", request.url),
    { status: 303 },
  );
}
