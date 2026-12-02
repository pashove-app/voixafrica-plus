import { cache } from "react";
import { db } from "./db";
import { withDbRetry } from "./db-retry";
import { readingTimeMinutes } from "./format";
import { stripHtml } from "./sanitize";
import { gradientByKey, type GradientPreset } from "./gradients";

export const FEATURED_KEY = "home_featured";

export interface FeaturedConfig {
  ids: string[];
  gradients: string[];
}

export const DEFAULT_FEATURED_CONFIG: FeaturedConfig = {
  ids: [],
  gradients: ["brand", "amber", "emerald"],
};

export interface FeaturedArticle {
  id: string;
  slug: string;
  title: string;
  titleFr: string;
  titleEn: string | null;
  category: string;
  categoryFr: string;
  categoryEn: string | null;
  categorySlug: string;
  excerpt: string;
  excerptFr: string;
  excerptEn: string | null;
  imageUrl: string | null;
  views: number;
  readingTime: number;
  gradient: GradientPreset;
}

function normalizeConfig(value: unknown): FeaturedConfig {
  if (!value || typeof value !== "object") return DEFAULT_FEATURED_CONFIG;
  const item = value as Record<string, unknown>;
  const ids = Array.isArray(item.ids)
    ? item.ids.filter((id): id is string => typeof id === "string").slice(0, 3)
    : [];
  const gradients = Array.isArray(item.gradients)
    ? item.gradients
        .filter((g): g is string => typeof g === "string")
        .slice(0, 3)
    : [];
  return {
    ids,
    gradients: [
      gradients[0] ?? DEFAULT_FEATURED_CONFIG.gradients[0],
      gradients[1] ?? DEFAULT_FEATURED_CONFIG.gradients[1],
      gradients[2] ?? DEFAULT_FEATURED_CONFIG.gradients[2],
    ],
  };
}

export const getFeaturedConfig = cache(async (): Promise<FeaturedConfig> => {
  try {
    const row = await withDbRetry(async () =>
      db.orm.public.Setting.where({ key: FEATURED_KEY }).first(),
    );
    if (!row) return DEFAULT_FEATURED_CONFIG;
    return normalizeConfig(JSON.parse(row.value));
  } catch {
    return DEFAULT_FEATURED_CONFIG;
  }
});

export async function saveFeaturedConfig(config: FeaturedConfig): Promise<void> {
  const value = JSON.stringify(config);
  const existing = await db.orm.public.Setting.where({
    key: FEATURED_KEY,
  }).first();

  if (existing) {
    await db.orm.public.Setting.where({ key: FEATURED_KEY }).update({
      value,
      updatedAt: new Date(),
    });
  } else {
    await db.orm.public.Setting.create({
      key: FEATURED_KEY,
      value,
      updatedAt: new Date(),
    });
  }
}

export const getFeaturedArticles = cache(
  async (): Promise<FeaturedArticle[]> => {
    const config = await getFeaturedConfig();

    let articles;
    try {
      articles = await withDbRetry(async () =>
        db.orm.public.Article.where({ status: "PUBLISHED" })
          .include("category")
          .orderBy((article) => article.createdAt.desc())
          .all(),
      );
    } catch {
      return [];
    }

    if (articles.length === 0) return [];

    const byId = new Map(articles.map((article) => [article.id, article]));
    const selected = config.ids
      .map((id) => byId.get(id))
      .filter((article): article is (typeof articles)[number] => Boolean(article));

    for (const article of articles) {
      if (selected.length >= 3) break;
      if (!selected.some((item) => item.id === article.id)) {
        selected.push(article);
      }
    }

    return selected.slice(0, 3).map((article, index) => {
      const excerptFr = stripHtml(article.contentFr).slice(0, 220);
      const excerptEn = article.contentEn
        ? stripHtml(article.contentEn).slice(0, 220)
        : null;

      return {
        id: article.id,
        slug: article.slug,
        title: article.titleFr,
        titleFr: article.titleFr,
        titleEn: article.titleEn,
        category: article.category.nameFr,
        categoryFr: article.category.nameFr,
        categoryEn: article.category.nameEn,
        categorySlug: article.category.slug,
        excerpt: excerptFr,
        excerptFr,
        excerptEn,
        imageUrl: article.imageUrl,
        views: article.views,
        readingTime: readingTimeMinutes(article.contentFr),
        gradient: gradientByKey(config.gradients[index]),
      };
    });
  },
);
