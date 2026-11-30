import Link from "next/link";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { withDbRetry } from "@/lib/db-retry";
import ConfirmDeleteButton from "@/components/admin/confirm-delete";

export const instant = false;

export default async function AdminEventsPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; updated?: string; deleted?: string }>;
}) {
  await connection();
  const { created, updated, deleted } = await searchParams;

  const events = await withDbRetry(async () =>
    db.orm.public.Event.orderBy((event) => event.createdAt.asc()).all(),
  );

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Événements</h1>
          <p className="mt-2 text-sm text-gray-400">
            {events.length} événement{events.length > 1 ? "s" : ""} publié
            {events.length > 1 ? "s" : ""}
          </p>
        </div>
        <Link
          href="/admin/evenements/new"
          className="rounded-full bg-[#E84818] px-5 py-3 text-sm font-bold text-white hover:bg-[#C93B12]"
        >
          + Nouvel événement
        </Link>
      </div>

      {created && <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">Événement créé.</p>}
      {updated && <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">Événement mis à jour.</p>}
      {deleted && <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">Événement supprimé.</p>}

      <div className="mt-8 overflow-hidden rounded-2xl border border-gray-800">
        {events.length === 0 ? (
          <p className="bg-[#111112] p-6 text-sm text-gray-400">Aucun événement.</p>
        ) : (
          <ul className="divide-y divide-gray-800">
            {events.map((event) => (
              <li key={event.id} className="bg-[#111112] px-5 py-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="font-medium text-white">{event.title}</p>
                    <p className="mt-1 text-xs text-gray-500">
                      {event.date} · {event.city}, {event.country} · {event.category}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link href="/evenements" className="text-xs text-gray-400 hover:text-white">
                      Voir →
                    </Link>
                    <Link
                      href={`/admin/evenements/${event.id}/edit`}
                      className="rounded-full border border-gray-700 px-3 py-1 text-xs font-medium text-gray-300 hover:border-[#F2A007] hover:text-white"
                    >
                      Modifier
                    </Link>
                    <ConfirmDeleteButton
                      action="/api/admin/events"
                      id={event.id}
                      message={`Supprimer l'événement « ${event.title} » ?`}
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
