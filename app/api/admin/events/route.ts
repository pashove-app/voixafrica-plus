import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { looksLikeHtml, sanitizeArticleHtml, stripHtml } from "@/lib/sanitize";

const CATEGORIES = new Set(["Musique", "Sport", "Culture", "Business", "Tech", "Événement"]);

function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function redirectTo(request: Request, path: string) {
  return NextResponse.redirect(new URL(path, request.url), { status: 303 });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) {
    return redirectTo(request, "/admin/login");
  }

  const form = await request.formData();
  const action = String(form.get("action") ?? "create");

  if (action === "delete") {
    const id = String(form.get("id") ?? "");
    if (id) await db.orm.public.Event.where({ id }).delete();
    return redirectTo(request, "/admin/evenements?deleted=1");
  }

  const isUpdate = action === "update";
  const id = String(form.get("id") ?? "");
  const formPath = isUpdate ? `/admin/evenements/${id}/edit` : "/admin/evenements/new";

  const title = String(form.get("title") ?? "").trim();
  const city = String(form.get("city") ?? "").trim();
  const country = String(form.get("country") ?? "").trim();
  const date = String(form.get("date") ?? "").trim();
  const category = String(form.get("category") ?? "");
  const rawDescription = String(form.get("description") ?? "").trim();
  const description = looksLikeHtml(rawDescription)
    ? sanitizeArticleHtml(rawDescription)
    : rawDescription;
  const imageUrl = String(form.get("imageUrl") ?? "").trim();
  const rawSlug = String(form.get("slug") ?? "").trim();

  if (
    title.length < 5 ||
    city.length < 2 ||
    country.length < 2 ||
    date.length < 4 ||
    stripHtml(description).length < 20 ||
    !CATEGORIES.has(category) ||
    !/^https?:\/\/\S+$/i.test(imageUrl)
  ) {
    return redirectTo(request, `${formPath}?error=champs`);
  }

  const slug = slugify(rawSlug.length > 0 ? rawSlug : title);
  if (!slug) return redirectTo(request, `${formPath}?error=champs`);

  const duplicate = await db.orm.public.Event.where({ slug }).select("id").first();
  if (duplicate && (!isUpdate || duplicate.id !== id)) {
    return redirectTo(request, `${formPath}?error=slug`);
  }

  const data = { slug, title, city, country, date, category, description, imageUrl };

  if (isUpdate) {
    await db.orm.public.Event.where({ id }).update(data);
    return redirectTo(request, "/admin/evenements?updated=1");
  }

  await db.orm.public.Event.create(data);
  return redirectTo(request, "/admin/evenements?created=1");
}
