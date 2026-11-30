import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { looksLikeHtml, sanitizeArticleHtml, stripHtml } from "@/lib/sanitize";
import {
  deleteUploadedImage,
  uploadImage,
  UploadError,
} from "@/lib/storage";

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

  if (action === "delete") {
    const id = String(form.get("id") ?? "");
    const existing = id
      ? await db.orm.public.HallOfFame.where({ id }).first()
      : null;

    if (existing) {
      await db.orm.public.HallOfFame.where({ id }).delete();
      if (existing.imageUrl) {
        await deleteUploadedImage(existing.imageUrl).catch(() => {});
      }
    }

    return redirectTo(request, "/admin/hall-of-fame?deleted=1");
  }

  const isUpdate = action === "update";
  const id = String(form.get("id") ?? "");
  const existing = isUpdate
    ? await db.orm.public.HallOfFame.where({ id }).first()
    : null;

  if (isUpdate && !existing) {
    return redirectTo(request, "/admin/hall-of-fame");
  }

  const name = String(form.get("name") ?? "").trim();
  const country = String(form.get("country") ?? "").trim();
  const domain = String(form.get("domain") ?? "").trim();
  const recordTitle = String(form.get("recordTitle") ?? "").trim();
  const recordValue = String(form.get("recordValue") ?? "").trim();
  const rawDescription = String(form.get("description") ?? "").trim();
  const description = looksLikeHtml(rawDescription)
    ? sanitizeArticleHtml(rawDescription)
    : rawDescription;
  const sourceUrl = String(form.get("sourceUrl") ?? "").trim();
  const remoteImageUrl = String(form.get("imageUrl") ?? "").trim();
  const rawSlug = String(form.get("slug") ?? "").trim();
  const numeroRaw = Number.parseInt(String(form.get("numero") ?? "0"), 10);
  const numero = Number.isFinite(numeroRaw) ? numeroRaw : 0;

  const formPath = isUpdate
    ? `/admin/hall-of-fame/${id}/edit`
    : "/admin/hall-of-fame/new";

  if (
    name.length < 2 ||
    country.length < 2 ||
    domain.length < 2 ||
    recordTitle.length < 3 ||
    recordValue.length < 1 ||
    stripHtml(description).length < 20
  ) {
    return redirectTo(request, `${formPath}?error=champs`);
  }

  if (!/^https?:\/\/\S+$/i.test(sourceUrl)) {
    return redirectTo(request, `${formPath}?error=source`);
  }

  if (remoteImageUrl.length > 0 && !/^https?:\/\/\S+$/i.test(remoteImageUrl)) {
    return redirectTo(request, `${formPath}?error=image`);
  }

  const slug = slugify(rawSlug.length > 0 ? rawSlug : name);
  if (!slug) return redirectTo(request, `${formPath}?error=champs`);

  const duplicate = await db.orm.public.HallOfFame.where({ slug })
    .select("id")
    .first();
  if (duplicate && (!isUpdate || duplicate.id !== id)) {
    return redirectTo(request, `${formPath}?error=slug`);
  }

  let imageUrl = isUpdate ? (existing?.imageUrl ?? "") : remoteImageUrl;
  if (!isUpdate) imageUrl = remoteImageUrl;

  const file = uploadedFile(form);
  if (file && file.size > 0) {
    try {
      imageUrl = await uploadImage(file, "hall-of-fame");
    } catch (error) {
      if (error instanceof UploadError) {
        return redirectTo(request, `${formPath}?error=image`);
      }
      throw error;
    }
  } else if (remoteImageUrl.length > 0) {
    imageUrl = remoteImageUrl;
  }

  const data = {
    slug,
    numero,
    name,
    country,
    domain,
    recordTitle,
    recordValue,
    description,
    sourceUrl,
    imageUrl: imageUrl.length > 0 ? imageUrl : null,
  };

  if (isUpdate) {
    await db.orm.public.HallOfFame.where({ id }).update(data);

    if (
      existing?.imageUrl &&
      existing.imageUrl !== data.imageUrl
    ) {
      await deleteUploadedImage(existing.imageUrl).catch(() => {});
    }

    return redirectTo(request, "/admin/hall-of-fame?updated=1");
  }

  await db.orm.public.HallOfFame.create(data);
  return redirectTo(request, "/admin/hall-of-fame?created=1");
}
