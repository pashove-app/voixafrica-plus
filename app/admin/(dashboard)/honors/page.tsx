import { connection } from "next/server";
import { db } from "@/lib/db";
import { withDbRetry } from "@/lib/db-retry";
import { formatDate } from "@/lib/format";
import { getHonorsPhase } from "@/lib/settings";

export const instant = false;

const STATUS_STYLES: Record<string, string> = {
  SUBMITTED: "bg-[#F2A007]/15 text-[#F2A007]",
  NOMINEE: "bg-emerald-500/15 text-emerald-400",
  REJECTED: "bg-[#E84818]/15 text-[#E84818]",
};

const STATUS_LABELS: Record<string, string> = {
  SUBMITTED: "Proposition",
  NOMINEE: "Nommé",
  REJECTED: "Rejeté",
};

const PHASES = [
  { value: "proposals", label: "Propositions" },
  { value: "voting", label: "Vote ouvert" },
  { value: "results", label: "Résultats publiés" },
];

export default async function AdminHonorsPage({
  searchParams,
}: {
  searchParams: Promise<{ updated?: string }>;
}) {
  await connection();
  const { updated } = await searchParams;

  const [submissions, votes, phase] = await Promise.all([
    withDbRetry(async () =>
      db.orm.public.HonorsSubmission.orderBy((row) =>
        row.createdAt.desc(),
      ).all(),
    ),
    withDbRetry(async () => db.orm.public.HonorsVote.all()),
    getHonorsPhase(),
  ]);

  const voteCounts = new Map<string, number>();
  for (const vote of votes) {
    voteCounts.set(
      vote.submissionId,
      (voteCounts.get(vote.submissionId) ?? 0) + 1,
    );
  }

  const nominees = submissions.filter((row) => row.status === "NOMINEE");
  const pending = submissions.filter((row) => row.status === "SUBMITTED");

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-extrabold tracking-tight">Honors</h1>
      <p className="mt-2 text-sm text-gray-400">
        {pending.length} proposition{pending.length > 1 ? "s" : ""} à vérifier ·{" "}
        {nominees.length} nommé{nominees.length > 1 ? "s" : ""} ·{" "}
        {votes.length} vote{votes.length > 1 ? "s" : ""}
      </p>

      {updated && (
        <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          Mis à jour.
        </p>
      )}

      <form
        action="/api/admin/honors/phase"
        method="post"
        className="mt-8 flex flex-wrap items-end gap-4 rounded-2xl border border-gray-800 bg-[#111112] p-5"
      >
        <div>
          <label
            htmlFor="honors-phase"
            className="mb-1 block text-sm font-medium text-gray-300"
          >
            Phase publique des Honors
          </label>
          <select
            id="honors-phase"
            name="phase"
            defaultValue={phase}
            className="rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-2 text-white outline-none focus:border-[#F2A007]"
          >
            {PHASES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          className="rounded-full bg-[#E84818] px-5 py-2 text-sm font-bold text-white hover:bg-[#C93B12]"
        >
          Enregistrer la phase
        </button>
        <p className="text-xs text-gray-500">
          « Vote ouvert » affiche les boutons de vote sur /honors.
        </p>
      </form>

      {submissions.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-gray-800 bg-[#111112] p-6 text-sm text-gray-400">
          Aucune proposition pour le moment.
        </p>
      ) : (
        <ul className="mt-8 space-y-4">
          {submissions.map((submission) => (
            <li
              key={submission.id}
              className="rounded-2xl border border-gray-800 bg-[#111112] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-white">
                    {submission.nomineeName}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">
                    {submission.category} ·{" "}
                    {submission.country ?? "Pays non précisé"} ·{" "}
                    {formatDate(submission.createdAt)}
                    {submission.email ? ` · ${submission.email}` : ""}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-[#F2A007]">
                    {voteCounts.get(submission.id) ?? 0} vote
                    {(voteCounts.get(submission.id) ?? 0) > 1 ? "s" : ""}
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${STATUS_STYLES[submission.status] ?? ""}`}
                  >
                    {STATUS_LABELS[submission.status] ?? submission.status}
                  </span>
                </div>
              </div>

              <p className="mt-4 whitespace-pre-line text-gray-300">
                {submission.justification}
              </p>

              <form
                action="/api/admin/honors"
                method="post"
                className="mt-4 flex flex-wrap gap-2"
              >
                <input type="hidden" name="id" value={submission.id} />
                <button
                  name="status"
                  value="NOMINEE"
                  className="rounded-full bg-emerald-600 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                >
                  Passer en nommé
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
                  value="SUBMITTED"
                  className="rounded-full border border-gray-700 px-4 py-2 text-xs font-medium text-gray-300 hover:text-white"
                >
                  Remettre en proposition
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
