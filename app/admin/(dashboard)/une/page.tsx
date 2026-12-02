import Link from "next/link";
import { connection } from "next/server";
import { db } from "@/lib/db";
import { withDbRetry } from "@/lib/db-retry";
import { GRADIENTS } from "@/lib/gradients";
import { getFeaturedConfig } from "@/lib/featured";

export const instant = false;

const INPUT =
  "w-full rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]";

export default async function AdminFeaturedPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string }>;
}) {
  await connection();
  const { saved } = await searchParams;

  const [articles, config] = await Promise.all([
    withDbRetry(async () =>
      db.orm.public.Article.where({ status: "PUBLISHED" })
        .include("category")
        .orderBy((article) => article.createdAt.desc())
        .all(),
    ),
    getFeaturedConfig(),
  ]);

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-extrabold tracking-tight">À la une</h1>
      <p className="mt-2 text-sm text-gray-400">
        Choisissez les trois articles affichés en grand sur la page d&apos;accueil,
        et la couleur du dégradé de chaque carte. Si un article n&apos;est pas
        sélectionné, le plus récent est utilisé automatiquement.
      </p>

      {saved && (
        <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          Sélection enregistrée. La page d&apos;accueil est à jour.
        </p>
      )}

      {articles.length < 3 && (
        <p className="mt-6 rounded-xl border border-[#F2A007]/40 bg-[#F2A007]/10 px-4 py-3 text-sm text-[#F2C15A]">
          Il n&apos;y a actuellement que {articles.length} article
          {articles.length > 1 ? "s" : ""} publié
          {articles.length > 1 ? "s" : ""}. Publiez au moins trois articles
          pour remplir les trois cartes de la une ; en attendant, la mise en
          page s&apos;adapte automatiquement.
        </p>
      )}

      <form
        action="/api/admin/featured"
        method="post"
        className="mt-8 space-y-6 rounded-2xl border border-gray-800 bg-[#111112] p-6 md:p-8"
      >
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="grid gap-4 rounded-2xl border border-gray-800 bg-[#0B0B0C] p-4 md:grid-cols-[1fr_220px]"
          >
            <div>
              <label
                htmlFor={`featured-${index}`}
                className="mb-1 block text-sm font-medium text-gray-300"
              >
                Article {index + 1}{" "}
                {index === 0 ? "(grande carte)" : ""}
              </label>
              <select
                id={`featured-${index}`}
                name={`featured${index}`}
                defaultValue={config.ids[index] ?? ""}
                className={INPUT}
              >
                <option value="">Sélection automatique</option>
                {articles.map((article) => (
                  <option key={article.id} value={article.id}>
                    {article.titleFr} — {article.category.nameFr}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor={`gradient-${index}`}
                className="mb-1 block text-sm font-medium text-gray-300"
              >
                Dégradé de la carte
              </label>
              <select
                id={`gradient-${index}`}
                name={`gradient${index}`}
                defaultValue={config.gradients[index]}
                className={INPUT}
              >
                {GRADIENTS.map((gradient) => (
                  <option key={gradient.key} value={gradient.key}>
                    {gradient.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}

        <button
          type="submit"
          className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white hover:bg-[#C93B12]"
        >
          Enregistrer la sélection
        </button>
      </form>

      <p className="mt-6 text-sm text-gray-500">
        Les images et textes du carrousel ne sont plus utilisés sur l&apos;accueil :
        la une est désormais construite à partir des articles.{" "}
        <Link
          href="/admin/accueil"
          className="font-bold text-[#F2A007] hover:underline"
        >
          Voir les autres réglages de l&apos;accueil →
        </Link>
      </p>
    </div>
  );
}
