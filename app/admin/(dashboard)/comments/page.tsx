import { connection } from "next/server";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const instant = false;

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-[#F2A007]/15 text-[#F2A007]",
  APPROVED: "bg-emerald-500/15 text-emerald-400",
  REJECTED: "bg-[#E84818]/15 text-[#E84818]",
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: "En attente",
  APPROVED: "Approuvé",
  REJECTED: "Rejeté",
};

export default async function AdminCommentsPage() {
  await connection();

  const comments = await db.orm.public.Comment.orderBy((comment) =>
    comment.createdAt.desc(),
  ).all();

  const pending = comments.filter((comment) => comment.status === "PENDING");
  const processed = comments.filter((comment) => comment.status !== "PENDING");

  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight">Commentaires</h1>
      <p className="mt-2 text-sm text-gray-400">
        {pending.length} en attente · {comments.length} au total
      </p>

      <section className="mt-8">
        <h2 className="text-lg font-bold uppercase tracking-wide">À modérer</h2>

        {pending.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-gray-800 bg-[#111112] p-6 text-sm text-gray-400">
            Rien à modérer pour le moment.
          </p>
        ) : (
          <ul className="mt-4 space-y-4">
            {pending.map((comment) => (
              <li
                key={comment.id}
                className="rounded-2xl border border-gray-800 bg-[#111112] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-white">{comment.authorName}</p>
                    <p className="text-xs text-gray-500">
                      {comment.authorEmail ?? "sans email"} ·{" "}
                      {formatDate(comment.createdAt)}
                    </p>
                  </div>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${STATUS_STYLES[comment.status]}`}
                  >
                    {STATUS_LABELS[comment.status] ?? comment.status}
                  </span>
                </div>

                <p className="mt-4 whitespace-pre-line text-gray-300">
                  {comment.content}
                </p>

                <form
                  action="/api/admin/comments"
                  method="post"
                  className="mt-5 flex flex-wrap gap-2"
                >
                  <input type="hidden" name="id" value={comment.id} />
                  <button
                    name="action"
                    value="approve"
                    className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-emerald-500"
                  >
                    Approuver
                  </button>
                  <button
                    name="action"
                    value="reject"
                    className="rounded-full bg-[#E84818] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
                  >
                    Rejeter
                  </button>
                  <button
                    name="action"
                    value="delete"
                    className="rounded-full border border-gray-700 px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:border-[#E84818] hover:text-white"
                  >
                    Supprimer
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <h2 className="text-lg font-bold uppercase tracking-wide">
          Historique
        </h2>

        {processed.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-gray-800 bg-[#111112] p-6 text-sm text-gray-400">
            Aucun commentaire traité.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-gray-800 overflow-hidden rounded-2xl border border-gray-800">
            {processed.map((comment) => (
              <li key={comment.id} className="bg-[#111112] px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-sm font-bold text-white">
                    {comment.authorName}
                  </p>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${STATUS_STYLES[comment.status] ?? ""}`}
                  >
                    {STATUS_LABELS[comment.status] ?? comment.status}
                  </span>
                </div>
                <p className="mt-2 line-clamp-2 text-sm text-gray-400">
                  {comment.content}
                </p>
                <form action="/api/admin/comments" method="post" className="mt-3">
                  <input type="hidden" name="id" value={comment.id} />
                  <button
                    name="action"
                    value="delete"
                    className="text-xs font-medium text-gray-500 transition-colors hover:text-[#E84818]"
                  >
                    Supprimer
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
