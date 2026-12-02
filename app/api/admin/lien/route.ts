import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  getLinkContent,
  saveLinkContent,
  type LinkContent,
} from "@/lib/link-content";
import { getSiteSettings, saveSiteSettings } from "@/lib/settings";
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

function httpUrl(value: unknown, fallback: string): string {
  const raw = String(value ?? "").trim();
  return /^https?:\/\/\S+$/i.test(raw) ? raw : fallback;
}

function urlOr(value: unknown, fallback: string): string {
  const raw = String(value ?? "").trim();
  if (!raw) return fallback;
  if (raw.startsWith("/")) return raw;
  return /^https?:\/\/\S+$/i.test(raw) ? raw : fallback;
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) {
    return redirectTo(request, "/admin/login");
  }

  const form = await request.formData();
  const current = await getLinkContent();
  const replaced: string[] = [];

  async function resolveImage(
    urlName: string,
    fileField: string,
    fallback: string,
  ): Promise<string> {
    const file = fileOf(form, fileField);
    if (file && file.size > 0) {
      const uploaded = await uploadImage(file, "link");
      if (fallback && fallback !== uploaded) replaced.push(fallback);
      return uploaded;
    }
    return urlOr(form.get(urlName), fallback);
  }

  try {
    const content: LinkContent = {
      coverImage: await resolveImage(
        "coverImageUrl",
        "coverImage",
        current.coverImage,
      ),
      avatarImage: await resolveImage(
        "avatarImageUrl",
        "avatarImage",
        current.avatarImage,
      ),
      tagline:
        String(form.get("tagline") ?? "").trim().slice(0, 240) ||
        current.tagline,
      background:
        String(form.get("background") ?? "").trim() || current.background,
      socialImages: {
        youtube: await resolveImage(
          "youtubeImageUrl",
          "youtubeImage",
          current.socialImages.youtube,
        ),
        tiktok: await resolveImage(
          "tiktokImageUrl",
          "tiktokImage",
          current.socialImages.tiktok,
        ),
        instagram: await resolveImage(
          "instagramImageUrl",
          "instagramImage",
          current.socialImages.instagram,
        ),
        facebook: await resolveImage(
          "facebookImageUrl",
          "facebookImage",
          current.socialImages.facebook,
        ),
      },
    };

    await saveLinkContent(content);

    const site = await getSiteSettings();
    await saveSiteSettings({
      ...site,
      socials: {
        youtube: httpUrl(form.get("youtubeUrl"), site.socials.youtube),
        tiktok: httpUrl(form.get("tiktokUrl"), site.socials.tiktok),
        instagram: httpUrl(form.get("instagramUrl"), site.socials.instagram),
        facebook: httpUrl(form.get("facebookUrl"), site.socials.facebook),
        whatsapp: httpUrl(form.get("whatsappUrl"), site.socials.whatsapp),
      },
    });

    for (const old of replaced) {
      await deleteUploadedImage(old).catch(() => {});
    }
  } catch (error) {
    if (error instanceof UploadError) {
      return redirectTo(request, "/admin/lien?error=image");
    }
    throw error;
  }

  return redirectTo(request, "/admin/lien?saved=1");
}
