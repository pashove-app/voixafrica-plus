import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { withDbRetry } from "@/lib/db-retry";
import RecordForm from "../../record-form";

export const instant = false;

const ERRORS: Record<string, string> = {
  champs: "Vérifiez les champs obligatoires (description de 20 caractères minimum).",
  slug: "Ce slug est déjà utilisé.",
  source: "L'URL de la source doit commencer par http:// ou https://.",
  image: "Le portrait n'a pas pu être envoyé (JPEG, PNG, WebP ou AVIF, 4 Mo max) ou l'URL est invalide.",
};

export default async function EditRecordPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await connection();

  const { id } = await params;
  const { error } = await searchParams;

  const record = await withDbRetry(async () =>
    db.orm.public.HallOfFame.where({ id }).first(),
  );

  if (!record) notFound();

  return (
    <div className="max-w-3xl">
      <Link
        href="/admin/hall-of-fame"
        className="text-sm text-gray-400 hover:text-white"
      >
        ← Retour au Hall of Fame
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight">
          Modifier la fiche
        </h1>
        <Link
          href={`/hall-of-fame/${record.slug}`}
          className="text-sm font-medium text-[#F2A007] hover:underline"
        >
          Voir sur le site →
        </Link>
      </div>

      {error && ERRORS[error] && (
        <p className="mt-6 rounded-xl border border-[#E84818]/40 bg-[#E84818]/10 px-4 py-3 text-sm text-[#E84818]">
          {ERRORS[error]}
        </p>
      )}

      <RecordForm record={record} />
    </div>
  );
}
