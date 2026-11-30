import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // Contenu frais à chaque appel : le sitemap suit les publications.
  await connection();

  const [articles, categories, records, countries, events] = await Promise.all([
    db.orm.public.Article.where({ status: "PUBLISHED" }).all(),
    db.orm.public.Category.all(),
    db.orm.public.HallOfFame.all(),
    db.orm.public.Country.all(),
    db.orm.public.Event.all(),
  ]);

  const now = new Date();

  const staticRoutes: Array<[string, number]> = [
    ["/formats", 0.7],
    ["/tv", 0.7],
    ["/shorts", 0.6],
    ["/interviews", 0.6],
    ["/dossiers", 0.6],
    ["/hall-of-fame", 0.8],
    ["/explorer-afrique", 0.8],
    ["/honors", 0.7],
    ["/evenements", 0.7],
    ["/verification", 0.7],
    ["/recherche", 0.3],
    ["/pashove", 0.5],
    ["/studio", 0.5],
    ["/publicite", 0.5],
    ["/contact", 0.4],
    ["/link", 0.3],
    ["/a-propos", 0.4],
    ["/proposer-un-sujet", 0.3],
    ["/mentions-legales", 0.2],
    ["/confidentialite", 0.2],
    ["/cgu", 0.2],
    ["/charte-commentaires", 0.2],
  ];

  return [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1,
    },
    ...staticRoutes.map(([path, priority]) => ({
      url: `${SITE_URL}${path}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority,
    })),
    ...categories.map((category) => ({
      url: `${SITE_URL}/rubriques/${category.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...records.map((record) => ({
      url: `${SITE_URL}/hall-of-fame/${record.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...countries.map((country) => ({
      url: `${SITE_URL}/pays/${country.slug}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
    ...events.map((event) => ({
      url: `${SITE_URL}/evenements?categorie=${encodeURIComponent(event.category)}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
    ...articles.map((article) => ({
      url: `${SITE_URL}/articles/${article.slug}`,
      lastModified: article.publishedAt ?? article.createdAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
  ];
}
