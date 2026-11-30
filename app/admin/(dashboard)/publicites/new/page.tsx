import Link from "next/link";
import AdForm from "../ad-form";

export const instant = false;

export default async function NewAdPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <div className="max-w-3xl">
      <Link
        href="/admin/publicites"
        className="text-sm text-gray-400 hover:text-white"
      >
        ← Régie pub
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight">
        Nouvelle campagne
      </h1>
      <p className="mt-2 text-sm text-gray-400">
        Le visuel apparaît avec la mention « Sponsorisé » à l&apos;emplacement
        choisi.
      </p>
      <AdForm error={error} />
    </div>
  );
}
