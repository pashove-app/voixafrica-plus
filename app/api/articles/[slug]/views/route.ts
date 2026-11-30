import { db } from "@/lib/db";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  const article = await db.orm.public.Article.where({ slug })
    .select("id", "views")
    .first();

  if (!article) {
    return Response.json({ error: "Article introuvable" }, { status: 404 });
  }

  const updated = await db.orm.public.Article.where({ id: article.id })
    .select("views")
    .update({ views: article.views + 1 });

  return Response.json({ views: updated?.views ?? article.views + 1 });
}
