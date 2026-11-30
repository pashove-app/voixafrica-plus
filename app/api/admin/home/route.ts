import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import {
  getHomeContent,
  saveHomeContent,
  type FeatureBlock,
  type HeroSlideContent,
  type HomeContent,
} from "@/lib/home-content";
import {
  deleteUploadedImage,
  uploadImage,
  UploadError,
} from "@/lib/storage";

function redirectTo(request: Request, path: string) {
  return NextResponse.redirect(new URL(path, request.url), { status: 303 });
}

function text(
  value: FormDataEntryValue | null,
  fallback: string,
  max = 400,
): string {
  const raw = String(value ?? "").trim();
  return raw.length > 0 ? raw.slice(0, max) : fallback;
}

function imageUrl(value: FormDataEntryValue | null, fallback: string): string {
  const raw = String(value ?? "").trim();
  return /^https?:\/\/\S+$/i.test(raw) ? raw : fallback;
}

function internalPath(value: FormDataEntryValue | null, fallback: string) {
  const raw = String(value ?? "").trim();
  return raw.startsWith("/") ? raw.slice(0, 300) : fallback;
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
  const current = await getHomeContent();
  const replaced: string[] = [];

  async function resolveImage(
    urlField: string,
    fileField: string,
    fallback: string,
  ): Promise<string> {
    const file = fileOf(form, fileField);
    if (file && file.size > 0) {
      const uploaded = await uploadImage(file, "home");
      if (fallback && fallback !== uploaded) replaced.push(fallback);
      return uploaded;
    }
    return imageUrl(form.get(urlField), fallback);
  }

  try {
    const hero: HeroSlideContent[] = [];
    for (let index = 0; index < current.hero.length; index += 1) {
      const fallback = current.hero[index];
      hero.push({
        image: await resolveImage(
          `heroImageUrl${index}`,
          `heroImage${index}`,
          fallback.image,
        ),
        href: internalPath(form.get(`heroHref${index}`), fallback.href),
        kickerFr: text(form.get(`heroKickerFr${index}`), fallback.kickerFr, 120),
        kickerEn: text(form.get(`heroKickerEn${index}`), fallback.kickerEn, 120),
        titleFr: text(form.get(`heroTitleFr${index}`), fallback.titleFr, 120),
        titleEn: text(form.get(`heroTitleEn${index}`), fallback.titleEn, 120),
        accentFr: text(form.get(`heroAccentFr${index}`), fallback.accentFr, 80),
        accentEn: text(form.get(`heroAccentEn${index}`), fallback.accentEn, 80),
        subtitleFr: text(
          form.get(`heroSubtitleFr${index}`),
          fallback.subtitleFr,
          300,
        ),
        subtitleEn: text(
          form.get(`heroSubtitleEn${index}`),
          fallback.subtitleEn,
          300,
        ),
        ctaFr: text(form.get(`heroCtaFr${index}`), fallback.ctaFr, 60),
        ctaEn: text(form.get(`heroCtaEn${index}`), fallback.ctaEn, 60),
      });
    }

    async function feature(
      prefix: "hall" | "pashove",
      fallback: FeatureBlock,
    ): Promise<FeatureBlock> {
      return {
        image: await resolveImage(
          `${prefix}ImageUrl`,
          `${prefix}Image`,
          fallback.image,
        ),
        href: internalPath(form.get(`${prefix}Href`), fallback.href),
        subtitleFr: text(
          form.get(`${prefix}SubtitleFr`),
          fallback.subtitleFr,
          120,
        ),
        subtitleEn: text(
          form.get(`${prefix}SubtitleEn`),
          fallback.subtitleEn,
          120,
        ),
        titleFr: text(form.get(`${prefix}TitleFr`), fallback.titleFr, 160),
        titleEn: text(form.get(`${prefix}TitleEn`), fallback.titleEn, 160),
        descriptionFr: text(
          form.get(`${prefix}DescriptionFr`),
          fallback.descriptionFr,
          400,
        ),
        descriptionEn: text(
          form.get(`${prefix}DescriptionEn`),
          fallback.descriptionEn,
          400,
        ),
      };
    }

    const content: HomeContent = {
      hero,
      hall: await feature("hall", current.hall),
      pashove: await feature("pashove", current.pashove),
    };

    await saveHomeContent(content);

    for (const old of replaced) {
      await deleteUploadedImage(old).catch(() => {});
    }
  } catch (error) {
    if (error instanceof UploadError) {
      return redirectTo(request, "/admin/accueil?error=image");
    }
    throw error;
  }

  return redirectTo(request, "/admin/accueil?saved=1");
}
