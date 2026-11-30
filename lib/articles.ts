import { cache } from "react";
import { db } from "./db";
import { withDbRetry } from "./db-retry";
import { REACTION_TYPES, type ReactionCounts } from "./reactions";

/**
 * `cache()` mémorise le résultat pour la durée d'une requête : la page et
 * `generateMetadata` partagent ainsi une seule lecture en base.
 */
export const getArticleBySlug = cache(async (slug: string) => {
  return withDbRetry(async () =>
    db.orm.public.Article.where({ slug })
      .include("category", (category) =>
        category.select("nameFr", "nameEn", "slug"),
      )
      .include("author", (author) => author.select("name"))
      .first(),
  );
});

export const getApprovedComments = cache(async (articleId: string) => {
  return withDbRetry(async () =>
    db.orm.public.Comment.where({ articleId, status: "APPROVED" })
      .orderBy((comment) => comment.createdAt.desc())
      .all(),
  );
});

export const getReactionCounts = cache(
  async (articleId: string): Promise<ReactionCounts> => {
    const rows = await withDbRetry(async () =>
      db.orm.public.ArticleReaction.where({ articleId }).all(),
    );

    const counts = Object.fromEntries(
      REACTION_TYPES.map((reaction) => [reaction.key, 0]),
    ) as ReactionCounts;

    for (const row of rows) {
      if (row.type in counts) {
        counts[row.type as keyof ReactionCounts] = row.count;
      }
    }

    return counts;
  },
);
