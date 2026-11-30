import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  PAGE_IMAGE_SLOTS,
  getPageImages,
  savePageImages,
  type PageImageMap,
} from "@/lib/page-images";
import {
  deleteUploadedImage,
  uploadImage,
  UploadError,
} from "@/lib/storage";

function redirectTo(request: Request, path: string) {
  return NextResponse.redirect(new URL(path, request.url), { status: 303 });
}

function fileOf(form: FormData, name: string): File | null {
  const entry = form.get(name);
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
  const current = await getPageImages();
  const next: PageImageMap = {};
  const replaced: string[] = [];

  try {
    for (const [index, slot] of PAGE_IMAGE_SLOTS.entries()) {
      const file = fileOf(form, `image_${index}`);
      const rawUrl = String(form.get(`imageUrl_${index}`) ?? "").trim();

      if (file && file.size > 0) {
        const uploaded = await uploadImage(file, "pages");
        if (current[slot.path]) replaced.push(current[slot.path]);
        next[slot.path] = uploaded;
        continue;
      }

      if (rawUrl.length === 0) {
        // Champ vidé : on revient à l'image par défaut.
        if (current[slot.path]) replaced.push(current[slot.path]);
        continue;
      }

      if (!/^https?:\/\/\S+$/i.test(rawUrl)) {
        return redirectTo(request, "/admin/images?error=image");
      }

      if (current[slot.path] && current[slot.path] !== rawUrl) {
        replaced.push(current[slot.path]);
      }
      next[slot.path] = rawUrl;
    }
  } catch (error) {
    if (error instanceof UploadError) {
      return redirectTo(request, "/admin/images?error=image");
    }
    throw error;
  }

  await savePageImages(next);

  for (const old of replaced) {
    await deleteUploadedImage(old).catch(() => {});
  }

  return redirectTo(request, "/admin/images?saved=1");
}
