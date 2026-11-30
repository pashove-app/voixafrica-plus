import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";

const STATUS_BY_ACTION: Record<string, string> = {
  approve: "APPROVED",
  reject: "REJECTED",
};

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) {
    return NextResponse.redirect(new URL("/admin/login", request.url), {
      status: 303,
    });
  }

  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  const action = String(form.get("action") ?? "");

  if (!id) {
    return NextResponse.json({ error: "Identifiant manquant" }, { status: 400 });
  }

  if (action === "delete") {
    await db.orm.public.Comment.where({ id }).delete();
  } else {
    const status = STATUS_BY_ACTION[action];
    if (!status) {
      return NextResponse.json({ error: "Action inconnue" }, { status: 400 });
    }
    await db.orm.public.Comment.where({ id }).update({ status });
  }

  return NextResponse.redirect(new URL("/admin/comments", request.url), {
    status: 303,
  });
}
