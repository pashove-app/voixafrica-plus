import Link from "next/link";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import DeleteArticleButton from "@/components/admin/delete-article";

export const instant = false;

export default async function AdminArticlesPage({
  searchParams,
}: {
  searchParams: Promise<{ updated?: string; deleted?: string }>;
}) {
  await connection();

  const { updated, deleted } = await searchParams;

  const articles = await db.orm.public.Article.include("category", (category) =>
    category.select("nameFr"),
  )
    .orderBy((article) => article.createdAt.desc())
    .all();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Articles</h1>
          <p className="mt-2 text-sm text-gray-400">
            {articles.length} article{articles.length > 1 ? "s" : ""} au total
          </p>
        </div>

        <Link
          href="/admin/articles/new"
          className="rounded-full bg-[#E84818] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
        >
          + Nouvel article
        </Link>
      </div>

      {updated && (
        <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          Article mis à jour.
        </p>
      )}
      {deleted && (
        <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          Article supprimé.
        </p>
      )}

      <div className="mt-8 overflow-hidden rounded-2xl border border-gray-800">
        {articles.length === 0 ? (
          <p className="bg-[#111112] p-6 text-sm text-gray-400">
            Aucun article. Créez le premier.
          </p>
        ) : (
          <ul className="divide-y divide-gray-800">
            {articles.map((article) => (
              <li key={article.id} className="bg-[#111112] px-5 py-4">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-medium text-white">{article.titleFr}</p>
                    <p className="mt-1 text-xs text-gray-500">
                      {article.category?.nameFr ?? "Sans rubrique"} ·{" "}
                      {formatDate(article.createdAt)} · {article.views} vues
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                        article.status === "PUBLISHED"
                          ? "bg-[#F2A007]/15 text-[#F2A007]"
                          : "bg-gray-800 text-gray-400"
                      }`}
                    >
                      {article.status === "PUBLISHED" ? "Publié" : "Brouillon"}
                    </span>

                    {article.status === "PUBLISHED" && (
                      <Link
                        href={`/articles/${article.slug}`}
                        className="text-xs font-medium text-gray-400 hover:text-white"
                      >
                        Voir →
                      </Link>
                    )}

                    <Link
                      href={`/admin/articles/${article.id}/edit`}
                      className="rounded-full border border-gray-700 px-3 py-1 text-xs font-medium text-gray-300 transition-colors hover:border-[#F2A007] hover:text-white"
                    >
                      Modifier
                    </Link>

                    <form action="/api/admin/articles" method="post">
                      <input type="hidden" name="id" value={article.id} />
                      <input
                        type="hidden"
                        name="status"
                        value={
                          article.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED"
                        }
                      />
                      <button
                        name="action"
                        value="status"
                        className="rounded-full border border-gray-700 px-3 py-1 text-xs font-medium text-gray-300 transition-colors hover:border-[#F2A007] hover:text-white"
                      >
                        {article.status === "PUBLISHED" ? "Dépublier" : "Publier"}
                      </button>
                    </form>

                    <DeleteArticleButton
                      id={article.id}
                      title={article.titleFr}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
