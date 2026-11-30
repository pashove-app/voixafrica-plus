import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { deleteUploadedImage, uploadArticleImage } from "@/lib/storage";
import { sanitizeArticleHtml, stripHtml } from "@/lib/sanitize";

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

function uploadedFile(form: FormData): File | null {
  const entry = form.get("image");
  return entry && typeof entry === "object" && "arrayBuffer" in entry
    ? (entry as File)
    : null;
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) {
    return redirectTo(request, "/admin/login");
  }

  const form = await request.formData();
  const action = String(form.get("action") ?? "create");

  if (action === "status") {
    const id = String(form.get("id") ?? "");
    const status = String(form.get("status") ?? "");

    if (!id || (status !== "DRAFT" && status !== "PUBLISHED")) {
      return NextResponse.json({ error: "Requête invalide" }, { status: 400 });
    }

    const existing = await db.orm.public.Article.where({ id })
      .select("publishedAt")
      .first();

    if (!existing) {
      return NextResponse.json({ error: "Article introuvable" }, { status: 404 });
    }

    await db.orm.public.Article.where({ id }).update({
      status,
      publishedAt:
        status === "PUBLISHED" ? (existing.publishedAt ?? new Date()) : null,
    });

    return redirectTo(request, "/admin/articles");
  }

  if (action === "delete") {
    const id = String(form.get("id") ?? "");
    const existing = await db.orm.public.Article.where({ id })
      .select("imageUrl")
      .first();

    if (!existing) {
      return redirectTo(request, "/admin/articles");
    }

    await db.orm.public.Article.where({ id }).delete();

    if (existing.imageUrl) {
      await deleteUploadedImage(existing.imageUrl).catch(() => {});
    }

    return redirectTo(request, "/admin/articles?deleted=1");
  }

  const isUpdate = action === "update";
  const id = String(form.get("id") ?? "");
  const existing = isUpdate
    ? await db.orm.public.Article.where({ id }).first()
    : null;

  if (isUpdate && !existing) {
    return redirectTo(request, "/admin/articles");
  }

  const formPath = isUpdate
    ? `/admin/articles/${id}/edit`
    : "/admin/articles/new";

  const titleFr = String(form.get("titleFr") ?? "").trim();
  const titleEn = String(form.get("titleEn") ?? "").trim();
  const contentFr = sanitizeArticleHtml(
    String(form.get("contentFr") ?? "").trim(),
  );
  const remoteImageUrl = String(form.get("imageUrl") ?? "").trim();
  const categoryId = String(form.get("categoryId") ?? "");
  const rawSlug = String(form.get("slug") ?? "").trim();
  const status = form.get("status") === "PUBLISHED" ? "PUBLISHED" : "DRAFT";
  const isFeatured = form.get("isFeatured") === "on";

  if (titleFr.length < 5 || stripHtml(contentFr).length < 20) {
    return redirectTo(request, `${formPath}?error=champs`);
  }

  const slug = isUpdate
    ? rawSlug.length > 0
      ? slugify(rawSlug)
      : existing!.slug
    : slugify(rawSlug.length > 0 ? rawSlug : titleFr);

  if (!slug) {
    return redirectTo(request, `${formPath}?error=champs`);
  }

  const duplicate = await db.orm.public.Article.where({ slug })
    .select("id")
    .first();
  if (duplicate && (!isUpdate || duplicate.id !== id)) {
    return redirectTo(request, `${formPath}?error=slug`);
  }

  const category = await db.orm.public.Category.where({ id: categoryId })
    .select("id")
    .first();
  if (!category) {
    return redirectTo(request, `${formPath}?error=categorie`);
  }

  if (remoteImageUrl.length > 0 && !/^https?:\/\/\S+$/i.test(remoteImageUrl)) {
    return redirectTo(request, `${formPath}?error=champs`);
  }

  let imageUrl = remoteImageUrl;
  let uploadedUrl: string | null = null;

  const file = uploadedFile(form);
  if (file && file.size > 0) {
    try {
      uploadedUrl = await uploadArticleImage(file);
      imageUrl = uploadedUrl;
    } catch {
      return redirectTo(request, `${formPath}?error=image`);
    }
  }

  const data = {
    slug,
    titleFr,
    titleEn: titleEn.length > 0 ? titleEn : null,
    contentFr,
    imageUrl: imageUrl.length > 0 ? imageUrl : null,
    isFeatured,
    status,
    publishedAt:
      status === "PUBLISHED"
        ? (existing?.publishedAt ?? new Date())
        : null,
    categoryId: category.id,
  };

  try {
    if (isUpdate) {
      await db.orm.public.Article.where({ id }).update(data);
    } else {
      await db.orm.public.Article.create({
        ...data,
        authorId: user.id,
      });
    }
  } catch {
    if (uploadedUrl) await deleteUploadedImage(uploadedUrl).catch(() => {});
    return redirectTo(request, `${formPath}?error=creation`);
  }

  if (
    isUpdate &&
    uploadedUrl &&
    existing?.imageUrl &&
    existing.imageUrl !== uploadedUrl
  ) {
    await deleteUploadedImage(existing.imageUrl).catch(() => {});
  }

  return redirectTo(
    request,
    isUpdate ? "/admin/articles?updated=1" : "/admin/articles",
  );
}
