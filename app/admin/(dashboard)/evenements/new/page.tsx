import Link from "next/link";
import EventForm from "../event-form";

export const instant = false;

export default async function NewEventPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="max-w-3xl">
      <Link href="/admin/evenements" className="text-sm text-gray-400 hover:text-white">
        ← Retour aux événements
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">Nouvel événement</h1>
      {error && (
        <p className="mt-6 rounded-xl border border-[#E84818]/40 bg-[#E84818]/10 px-4 py-3 text-sm text-[#E84818]">
          {error === "slug" ? "Ce slug est déjà utilisé." : "Vérifiez les champs obligatoires."}
        </p>
      )}
      <EventForm />
    </div>
  );
}
