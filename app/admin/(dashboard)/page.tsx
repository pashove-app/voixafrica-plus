import Link from "next/link";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const instant = false;

export default async function AdminDashboardPage() {
  await connection();

  const [articles, comments] = await Promise.all([
    db.orm.public.Article.orderBy((article) => article.createdAt.desc()).all(),
    db.orm.public.Comment.orderBy((comment) => comment.createdAt.desc()).all(),
  ]);

  const published = articles.filter((article) => article.status === "PUBLISHED");
  const pending = comments.filter((comment) => comment.status === "PENDING");
  const totalViews = articles.reduce((sum, article) => sum + article.views, 0);
  const recentArticles = articles.slice(0, 5);

  const stats = [
    { label: "Articles publiés", value: published.length },
    { label: "Brouillons", value: articles.length - published.length },
    { label: "Commentaires en attente", value: pending.length },
    { label: "Vues cumulées", value: totalViews },
  ];

  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight">
        Tableau de bord
      </h1>
      <p className="mt-2 text-sm text-gray-400">
        Vue d&apos;ensemble de la rédaction et de la modération.
      </p>

      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-gray-800 bg-[#111112] p-5"
          >
            <p className="text-xs font-bold uppercase tracking-widest text-gray-500">
              {stat.label}
            </p>
            <p className="mt-3 text-3xl font-extrabold text-[#F2A007]">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <section className="mt-10">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold uppercase tracking-wide">
            Derniers articles
          </h2>
          <Link
            href="/admin/articles"
            className="text-sm font-medium text-[#F2A007] hover:underline"
          >
            Tout voir
          </Link>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-gray-800">
          {recentArticles.length === 0 ? (
            <p className="p-6 text-sm text-gray-400">Aucun article.</p>
          ) : (
            <ul className="divide-y divide-gray-800">
              {recentArticles.map((article) => (
                <li
                  key={article.id}
                  className="flex flex-wrap items-center justify-between gap-3 bg-[#111112] px-5 py-4"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium text-white">
                      {article.titleFr}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {formatDate(article.createdAt)} · {article.views} vues
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                      article.status === "PUBLISHED"
                        ? "bg-[#F2A007]/15 text-[#F2A007]"
                        : "bg-gray-800 text-gray-400"
                    }`}
                  >
                    {article.status === "PUBLISHED" ? "Publié" : "Brouillon"}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="mt-10">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-lg font-bold uppercase tracking-wide">
            Commentaires à modérer
          </h2>
          <Link
            href="/admin/comments"
            className="text-sm font-medium text-[#F2A007] hover:underline"
          >
            Modérer
          </Link>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-gray-800">
          {pending.length === 0 ? (
            <p className="bg-[#111112] p-6 text-sm text-gray-400">
              Aucun commentaire en attente. 🎉
            </p>
          ) : (
            <ul className="divide-y divide-gray-800">
              {pending.slice(0, 5).map((comment) => (
                <li key={comment.id} className="bg-[#111112] px-5 py-4">
                  <p className="text-sm font-bold text-white">
                    {comment.authorName}
                  </p>
                  <p className="mt-1 line-clamp-2 text-sm text-gray-400">
                    {comment.content}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>
    </div>
  );
}
