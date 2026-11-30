import Link from "next/link";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { withDbRetry } from "@/lib/db-retry";
import { stripHtml } from "@/lib/sanitize";

export const instant = false;

export default async function AdminCountriesPage({
  searchParams,
}: {
  searchParams: Promise<{ updated?: string }>;
}) {
  await connection();
  const { updated } = await searchParams;

  const countries = await withDbRetry(async () =>
    db.orm.public.Country.orderBy((country) => country.name.asc()).all(),
  );

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-extrabold tracking-tight">Pays</h1>
      <p className="mt-2 text-sm text-gray-400">
        {countries.length} pays — modifiez la description riche affichée sur la
        page publique.
      </p>

      {updated && (
        <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          Description enregistrée.
        </p>
      )}

      <ul className="mt-8 space-y-3">
        {countries.map((country) => (
          <li
            key={country.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gray-800 bg-[#111112] p-5"
          >
            <div className="min-w-0">
              <p className="font-bold text-white">{country.name}</p>
              <p className="mt-1 text-xs uppercase tracking-widest text-gray-500">
                {country.region} · /pays/{country.slug}
              </p>
              <p className="mt-2 line-clamp-2 text-sm text-gray-400">
                {stripHtml(country.description)}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <Link
                href={`/pays/${country.slug}`}
                className="text-xs text-gray-400 hover:text-white"
              >
                Voir →
              </Link>
              <Link
                href={`/admin/pays/${country.id}/edit`}
                className="rounded-full border border-gray-700 px-4 py-1.5 text-xs font-medium text-gray-300 hover:border-[#F2A007] hover:text-white"
              >
                Modifier
              </Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
