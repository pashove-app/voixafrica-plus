import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { withDbRetry } from "@/lib/db-retry";
import EventForm from "../../event-form";

export const instant = false;

export default async function EditEventPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await connection();
  const { id } = await params;
  const { error } = await searchParams;

  const event = await withDbRetry(async () =>
    db.orm.public.Event.where({ id }).first(),
  );
  if (!event) notFound();

  return (
    <div className="max-w-3xl">
      <Link href="/admin/evenements" className="text-sm text-gray-400 hover:text-white">
        ← Retour aux événements
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Modifier l&apos;événement</h1>
      {error && (
        <p className="mt-6 rounded-xl border border-[#E84818]/40 bg-[#E84818]/10 px-4 py-3 text-sm text-[#E84818]">
          {error === "slug" ? "Ce slug est déjà utilisé." : "Vérifiez les champs obligatoires."}
        </p>
      )}
      <EventForm event={event} />
    </div>
  );
}
