import { db } from "@/lib/db";
import { isReactionKey } from "@/lib/reactions";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Corps JSON invalide" }, { status: 400 });
  }

  const type = (body as { type?: unknown } | null)?.type;
  if (!isReactionKey(type)) {
    return Response.json({ error: "Type de réaction inconnu" }, { status: 400 });
  }

  const article = await db.orm.public.Article.where({ slug })
    .select("id")
    .first();

  if (!article) {
    return Response.json({ error: "Article introuvable" }, { status: 404 });
  }

  const existing = await db.orm.public.ArticleReaction.where({
    articleId: article.id,
    type,
  }).first();

  const count = existing
    ? (
        await db.orm.public.ArticleReaction.where({ id: existing.id }).update({
          count: existing.count + 1,
        })
      )?.count ?? existing.count + 1
    : (
        await db.orm.public.ArticleReaction.create({
          articleId: article.id,
          type,
          count: 1,
        })
      ).count;

  return Response.json({ type, count });
}
