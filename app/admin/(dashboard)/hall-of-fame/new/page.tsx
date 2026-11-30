import Link from "next/link";
import RecordForm from "../record-form";

export const instant = false;

const ERRORS: Record<string, string> = {
  champs: "Vérifiez les champs obligatoires (description de 20 caractères minimum).",
  slug: "Ce slug est déjà utilisé.",
  source: "L'URL de la source doit commencer par http:// ou https://.",
  image: "Le portrait n'a pas pu être envoyé (JPEG, PNG, WebP ou AVIF, 5 Mo max) ou l'URL est invalide.",
};

export default async function NewRecordPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="max-w-3xl">
      <Link
        href="/admin/hall-of-fame"
        className="text-sm text-gray-400 hover:text-white"
      >
        ← Retour au Hall of Fame
      </Link>

      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">
        Nouvelle fiche
      </h1>

      {error && ERRORS[error] && (
        <p className="mt-6 rounded-xl border border-[#E84818]/40 bg-[#E84818]/10 px-4 py-3 text-sm text-[#E84818]">
          {ERRORS[error]}
        </p>
      )}

      <RecordForm />
    </div>
  );
}
