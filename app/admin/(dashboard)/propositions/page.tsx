import { connection } from "next/server";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";

export const instant = false;

const STATUS_STYLES: Record<string, string> = {
  NEW: "bg-[#F2A007]/15 text-[#F2A007]",
  REVIEWED: "bg-emerald-500/15 text-emerald-400",
  REJECTED: "bg-[#E84818]/15 text-[#E84818]",
};

const STATUS_LABELS: Record<string, string> = {
  NEW: "Nouveau",
  REVIEWED: "Retenu",
  REJECTED: "Rejeté",
};

export default async function AdminProposalsPage({
  searchParams,
}: {
  searchParams: Promise<{ updated?: string }>;
}) {
  await connection();
  const { updated } = await searchParams;

  const proposals = await db.orm.public.SubjectProposal.orderBy((proposal) =>
    proposal.createdAt.desc(),
  ).all();

  return (
    <div>
      <h1 className="text-3xl font-extrabold tracking-tight">Propositions</h1>
      <p className="mt-2 text-sm text-gray-400">
        {proposals.length} sujet{proposals.length > 1 ? "s" : ""} envoyé
        {proposals.length > 1 ? "s" : ""} par les lecteurs
      </p>

      {updated && (
        <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          Proposition mise à jour.
        </p>
      )}

      {proposals.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-gray-800 bg-[#111112] p-6 text-sm text-gray-400">
          Aucune proposition pour le moment.
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {proposals.map((proposal) => (
            <li
              key={proposal.id}
              className="rounded-2xl border border-gray-800 bg-[#111112] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-white">{proposal.title}</p>
                  <p className="mt-1 text-xs text-gray-500">
                    {proposal.country ?? "Pays non précisé"} ·{" "}
                    {formatDate(proposal.createdAt)}
                    {proposal.email ? ` · ${proposal.email}` : ""}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${STATUS_STYLES[proposal.status] ?? ""}`}
                >
                  {STATUS_LABELS[proposal.status] ?? proposal.status}
                </span>
              </div>

              <p className="mt-4 whitespace-pre-line text-gray-300">
                {proposal.description}
              </p>

              {proposal.sourceUrl && (
                <a
                  href={proposal.sourceUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-block text-xs text-[#F2A007] hover:underline"
                >
                  Source fournie →
                </a>
              )}

              <form
                action="/api/admin/proposals"
                method="post"
                className="mt-4 flex flex-wrap gap-2"
              >
                <input type="hidden" name="id" value={proposal.id} />
                <button
                  name="status"
                  value="REVIEWED"
                  className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  Retenir
                </button>
                <button
                  name="status"
                  value="REJECTED"
                  className="rounded-full bg-[#E84818] px-4 py-2 text-xs font-bold text-white hover:bg-[#C93B12]"
                >
                  Rejeter
                </button>
                <button
                  name="status"
                  value="NEW"
                  className="rounded-full border border-gray-700 px-4 py-2 text-xs font-medium text-gray-300 hover:text-white"
                >
                  Remettre à nouveau
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
