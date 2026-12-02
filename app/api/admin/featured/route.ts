import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { withDbRetry } from "@/lib/db-retry";
import { GRADIENTS } from "@/lib/gradients";
import {
  saveFeaturedConfig,
  type FeaturedConfig,
} from "@/lib/featured";

function redirectTo(request: Request, path: string) {
  return NextResponse.redirect(new URL(path, request.url), { status: 303 });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) {
    return redirectTo(request, "/admin/login");
  }

  const form = await request.formData();
  const articles = await withDbRetry(async () =>
    db.orm.public.Article.where({ status: "PUBLISHED" })
      .select("id")
      .all(),
  );
  const published = new Set(articles.map((article) => article.id));
  const allowedGradients = new Set(GRADIENTS.map((gradient) => gradient.key));

  const ids: string[] = [];
  const gradients: string[] = [];

  for (let index = 0; index < 3; index += 1) {
    const id = String(form.get(`featured${index}`) ?? "");
    const gradient = String(form.get(`gradient${index}`) ?? "");
    if (id && published.has(id)) ids.push(id);
    gradients.push(allowedGradients.has(gradient) ? gradient : "brand");
  }

  const config: FeaturedConfig = { ids, gradients };
  await saveFeaturedConfig(config);

  return redirectTo(request, "/admin/une?saved=1");
}
