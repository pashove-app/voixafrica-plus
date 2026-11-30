import { cache } from "react";
import { db } from "./db";
import { withDbRetry } from "./db-retry";
import { MESSAGES } from "./i18n";

export const HOME_CONTENT_KEY = "home_content";

export interface HeroCopy {
  kickerFr: string;
  kickerEn: string;
  titleFr: string;
  titleEn: string;
  accentFr: string;
  accentEn: string;
  subtitleFr: string;
  subtitleEn: string;
  ctaFr: string;
  ctaEn: string;
}

export interface HeroSlideContent extends HeroCopy {
  image: string;
  href: string;
}

export interface FeatureBlock {
  image: string;
  subtitleFr: string;
  subtitleEn: string;
  titleFr: string;
  titleEn: string;
  descriptionFr: string;
  descriptionEn: string;
  href: string;
}

export interface HomeContent {
  hero: HeroSlideContent[];
  hall: FeatureBlock;
  pashove: FeatureBlock;
}

const HERO_IMAGES = [
  "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=1920",
  "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&q=80&w=1920",
  "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=1920",
  "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=1920",
  "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&q=80&w=1920",
];

const HERO_HREFS = [
  "/rubriques/actualites",
  "/rubriques/culture",
  "/rubriques/musique",
  "/rubriques/sport",
  "/rubriques/societe",
];

function defaultHero(): HeroSlideContent[] {
  return HERO_IMAGES.map((image, index) => {
    const fr = MESSAGES.fr.home.hero[index];
    const en = MESSAGES.en.home.hero[index];
    return {
      image,
      href: HERO_HREFS[index],
      kickerFr: fr.kicker,
      kickerEn: en.kicker,
      titleFr: fr.title,
      titleEn: en.title,
      accentFr: fr.accent,
      accentEn: en.accent,
      subtitleFr: fr.subtitle,
      subtitleEn: en.subtitle,
      ctaFr: fr.cta,
      ctaEn: en.cta,
    };
  });
}

export const DEFAULT_HOME_CONTENT: HomeContent = {
  hero: defaultHero(),
  hall: {
    image:
      "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=1920&q=80",
    subtitleFr: MESSAGES.fr.home.hall.subtitle,
    subtitleEn: MESSAGES.en.home.hall.subtitle,
    titleFr: MESSAGES.fr.home.hall.title,
    titleEn: MESSAGES.en.home.hall.title,
    descriptionFr: MESSAGES.fr.home.hall.description,
    descriptionEn: MESSAGES.en.home.hall.description,
    href: "/hall-of-fame",
  },
  pashove: {
    image:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1920&q=80",
    subtitleFr: MESSAGES.fr.home.pashove.subtitle,
    subtitleEn: MESSAGES.en.home.pashove.subtitle,
    titleFr: MESSAGES.fr.home.pashove.title,
    titleEn: MESSAGES.en.home.pashove.title,
    descriptionFr: MESSAGES.fr.home.pashove.description,
    descriptionEn: MESSAGES.en.home.pashove.description,
    href: "/pashove",
  },
};

function text(value: unknown, fallback: string, max = 400): string {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim().slice(0, max)
    : fallback;
}

function url(value: unknown, fallback: string): string {
  return typeof value === "string" && /^https?:\/\/\S+$/i.test(value)
    ? value
    : fallback;
}

function path(value: unknown, fallback: string): string {
  return typeof value === "string" && value.startsWith("/")
    ? value.slice(0, 300)
    : fallback;
}

function mergeHero(
  value: unknown,
  fallback: HeroSlideContent,
): HeroSlideContent {
  if (!value || typeof value !== "object") return fallback;
  const item = value as Record<string, unknown>;
  return {
    image: url(item.image, fallback.image),
    href: path(item.href, fallback.href),
    kickerFr: text(item.kickerFr, fallback.kickerFr, 120),
    kickerEn: text(item.kickerEn, fallback.kickerEn, 120),
    titleFr: text(item.titleFr, fallback.titleFr, 120),
    titleEn: text(item.titleEn, fallback.titleEn, 120),
    accentFr: text(item.accentFr, fallback.accentFr, 80),
    accentEn: text(item.accentEn, fallback.accentEn, 80),
    subtitleFr: text(item.subtitleFr, fallback.subtitleFr, 300),
    subtitleEn: text(item.subtitleEn, fallback.subtitleEn, 300),
    ctaFr: text(item.ctaFr, fallback.ctaFr, 60),
    ctaEn: text(item.ctaEn, fallback.ctaEn, 60),
  };
}

function mergeFeature(value: unknown, fallback: FeatureBlock): FeatureBlock {
  if (!value || typeof value !== "object") return fallback;
  const item = value as Record<string, unknown>;
  return {
    image: url(item.image, fallback.image),
    subtitleFr: text(item.subtitleFr, fallback.subtitleFr, 120),
    subtitleEn: text(item.subtitleEn, fallback.subtitleEn, 120),
    titleFr: text(item.titleFr, fallback.titleFr, 160),
    titleEn: text(item.titleEn, fallback.titleEn, 160),
    descriptionFr: text(item.descriptionFr, fallback.descriptionFr, 400),
    descriptionEn: text(item.descriptionEn, fallback.descriptionEn, 400),
    href: path(item.href, fallback.href),
  };
}

export const getHomeContent = cache(async (): Promise<HomeContent> => {
  let row;
  try {
    row = await withDbRetry(async () =>
      db.orm.public.Setting.where({ key: HOME_CONTENT_KEY }).first(),
    );
  } catch (error) {
    console.error(
      "[home] lecture du contenu impossible :",
      error instanceof Error ? error.message : error,
    );
    return DEFAULT_HOME_CONTENT;
  }

  if (!row) return DEFAULT_HOME_CONTENT;

  try {
    const parsed = JSON.parse(row.value) as Record<string, unknown>;
    const rawHero = Array.isArray(parsed.hero) ? parsed.hero : [];
    return {
      hero: DEFAULT_HOME_CONTENT.hero.map((fallback, index) =>
        mergeHero(rawHero[index], fallback),
      ),
      hall: mergeFeature(parsed.hall, DEFAULT_HOME_CONTENT.hall),
      pashove: mergeFeature(parsed.pashove, DEFAULT_HOME_CONTENT.pashove),
    };
  } catch {
    return DEFAULT_HOME_CONTENT;
  }
});

export async function saveHomeContent(content: HomeContent): Promise<void> {
  const value = JSON.stringify(content);
  const existing = await db.orm.public.Setting.where({
    key: HOME_CONTENT_KEY,
  }).first();

  if (existing) {
    await db.orm.public.Setting.where({ key: HOME_CONTENT_KEY }).update({
      value,
      updatedAt: new Date(),
    });
  } else {
    await db.orm.public.Setting.create({
      key: HOME_CONTENT_KEY,
      value,
      updatedAt: new Date(),
    });
  }
}
