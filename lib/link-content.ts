import { cache } from "react";
import { db } from "./db";
import { withDbRetry } from "./db-retry";
import { SOCIAL_LINKS } from "./site-content";
import { GRADIENTS } from "./gradients";

export const LINK_CONTENT_KEY = "link_content";

export interface LinkSocialImages {
  youtube: string;
  tiktok: string;
  instagram: string;
  facebook: string;
}

export interface LinkContent {
  coverImage: string;
  avatarImage: string;
  tagline: string;
  background: string;
  socialImages: LinkSocialImages;
}

function defaultImage(key: string): string {
  return SOCIAL_LINKS.find((social) => social.key === key)?.image ?? "";
}

export const DEFAULT_LINK_CONTENT: LinkContent = {
  coverImage:
    "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=1600",
  avatarImage: "/icon.png",
  tagline: "La voix qui vous informe, vous inspire et vous propulse.",
  background: "brand",
  socialImages: {
    youtube: defaultImage("youtube"),
    tiktok: defaultImage("tiktok"),
    instagram: defaultImage("instagram"),
    facebook: defaultImage("facebook"),
  },
};

function text(value: unknown, fallback: string, max = 240): string {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim().slice(0, max)
    : fallback;
}

function imageUrl(value: unknown, fallback: string): string {
  if (typeof value !== "string") return fallback;
  const trimmed = value.trim();
  if (!trimmed) return fallback;
  if (trimmed.startsWith("/")) return trimmed;
  return /^https?:\/\/\S+$/i.test(trimmed) ? trimmed : fallback;
}

export const getLinkContent = cache(async (): Promise<LinkContent> => {
  try {
    const row = await withDbRetry(async () =>
      db.orm.public.Setting.where({ key: LINK_CONTENT_KEY }).first(),
    );
    if (!row) return DEFAULT_LINK_CONTENT;

    const parsed = JSON.parse(row.value) as Record<string, unknown>;
    const socialImages =
      parsed.socialImages && typeof parsed.socialImages === "object"
        ? (parsed.socialImages as Record<string, unknown>)
        : {};
    const background =
      typeof parsed.background === "string" &&
      GRADIENTS.some((gradient) => gradient.key === parsed.background)
        ? parsed.background
        : DEFAULT_LINK_CONTENT.background;

    return {
      coverImage: imageUrl(
        parsed.coverImage,
        DEFAULT_LINK_CONTENT.coverImage,
      ),
      avatarImage: imageUrl(
        parsed.avatarImage,
        DEFAULT_LINK_CONTENT.avatarImage,
      ),
      tagline: text(parsed.tagline, DEFAULT_LINK_CONTENT.tagline),
      background,
      socialImages: {
        youtube: imageUrl(
          socialImages.youtube,
          DEFAULT_LINK_CONTENT.socialImages.youtube,
        ),
        tiktok: imageUrl(
          socialImages.tiktok,
          DEFAULT_LINK_CONTENT.socialImages.tiktok,
        ),
        instagram: imageUrl(
          socialImages.instagram,
          DEFAULT_LINK_CONTENT.socialImages.instagram,
        ),
        facebook: imageUrl(
          socialImages.facebook,
          DEFAULT_LINK_CONTENT.socialImages.facebook,
        ),
      },
    };
  } catch {
    return DEFAULT_LINK_CONTENT;
  }
});

export async function saveLinkContent(content: LinkContent): Promise<void> {
  const value = JSON.stringify(content);
  const existing = await db.orm.public.Setting.where({
    key: LINK_CONTENT_KEY,
  }).first();

  if (existing) {
    await db.orm.public.Setting.where({ key: LINK_CONTENT_KEY }).update({
      value,
      updatedAt: new Date(),
    });
  } else {
    await db.orm.public.Setting.create({
      key: LINK_CONTENT_KEY,
      value,
      updatedAt: new Date(),
    });
  }
}
