import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { withDbRetry } from "@/lib/db-retry";
import CountryForm from "../../country-form";

export const instant = false;

export default async function EditCountryPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await connection();
  const { id } = await params;
  const { error } = await searchParams;

  const country = await withDbRetry(async () =>
    db.orm.public.Country.where({ id }).first(),
  );

  if (!country) notFound();

  return (
    <div className="max-w-3xl">
      <Link
        href="/admin/pays"
        className="text-sm text-gray-400 hover:text-white"
      >
        ← Retour aux pays
      </Link>
      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">
        {country.name}
      </h1>
      <p className="mt-2 text-sm text-gray-400">
        Description affichée sur /pays/{country.slug}.
      </p>

      {error === "champs" && (
        <p className="mt-6 rounded-xl border border-[#E84818]/40 bg-[#E84818]/10 px-4 py-3 text-sm text-[#E84818]">
          La description doit contenir au moins 20 caractères.
        </p>
      )}

      <CountryForm country={country} />
    </div>
  );
}
