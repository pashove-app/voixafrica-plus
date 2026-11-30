import Link from "next/link";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { withDbRetry } from "@/lib/db-retry";
import ConfirmDeleteButton from "@/components/admin/confirm-delete";

export const instant = false;

export default async function AdminHallOfFamePage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; updated?: string; deleted?: string }>;
}) {
  await connection();

  const { created, updated, deleted } = await searchParams;

  const records = await withDbRetry(async () =>
    db.orm.public.HallOfFame.orderBy((record) => record.numero.asc()).all(),
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Hall of Fame
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            {records.length} fiche{records.length > 1 ? "s" : ""} — chaque record
            exige une source officielle.
          </p>
        </div>

        <Link
          href="/admin/hall-of-fame/new"
          className="rounded-full bg-[#E84818] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
        >
          + Nouvelle fiche
        </Link>
      </div>

      {created && (
        <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          Fiche créée.
        </p>
      )}
      {updated && (
        <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          Fiche mise à jour.
        </p>
      )}
      {deleted && (
        <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          Fiche supprimée.
        </p>
      )}

      <div className="mt-8 overflow-hidden rounded-2xl border border-gray-800">
        {records.length === 0 ? (
          <p className="bg-[#111112] p-6 text-sm text-gray-400">
            Aucune fiche. Créez la première.
          </p>
        ) : (
          <ul className="divide-y divide-gray-800">
            {records.map((record) => (
              <li key={record.id} className="bg-[#111112] px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-medium text-white">
                      {String(record.numero).padStart(2, "0")} · {record.name}
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      {record.country} · {record.domain} ·{" "}
                      <span className="text-[#F2A007]">
                        {record.recordValue}
                      </span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/hall-of-fame/${record.slug}`}
                      className="text-xs font-medium text-gray-400 hover:text-white"
                    >
                      Voir →
                    </Link>
                    <Link
                      href={`/admin/hall-of-fame/${record.id}/edit`}
                      className="rounded-full border border-gray-700 px-3 py-1 text-xs font-medium text-gray-300 transition-colors hover:border-[#F2A007] hover:text-white"
                    >
                      Modifier
                    </Link>
                    <ConfirmDeleteButton
                      action="/api/admin/hall-of-fame"
                      id={record.id}
                      message={`Supprimer la fiche « ${record.name} » ?`}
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
