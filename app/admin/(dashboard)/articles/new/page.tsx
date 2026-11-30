import Link from "next/link";
import { connection } from "next/server";
import { db } from "@/lib/db";
import ImagePicker from "@/components/admin/image-picker";
import RichTextEditor from "@/components/admin/rich-text-editor";

export const instant = false;

const ERRORS: Record<string, string> = {
  champs: "Le titre et le contenu sont obligatoires.",
  slug: "Ce slug est déjà utilisé. Choisissez-en un autre.",
  categorie: "Choisissez une rubrique valide.",
  image: "Image refusée : format non pris en charge ou fichier supérieur à 5 Mo.",
  creation: "L’article n’a pas pu être créé. Réessayez.",
};

export default async function NewArticlePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  await connection();

  const { error } = await searchParams;

  const categories = await db.orm.public.Category.orderBy((category) =>
    category.nameFr.asc(),
  ).all();

  return (
    <div className="max-w-3xl">
      <Link
        href="/admin/articles"
        className="text-sm text-gray-400 transition-colors hover:text-white"
      >
        ← Retour aux articles
      </Link>

      <h1 className="mt-4 text-3xl font-extrabold tracking-tight">
        Nouvel article
      </h1>

      {error && ERRORS[error] && (
        <p className="mt-6 rounded-xl border border-[#E84818]/40 bg-[#E84818]/10 px-4 py-3 text-sm text-[#E84818]">
          {ERRORS[error]}
        </p>
      )}

      {categories.length === 0 ? (
        <p className="mt-8 rounded-2xl border border-gray-800 bg-[#111112] p-6 text-sm text-gray-400">
          Aucune rubrique en base. Lancez{" "}
          <code className="text-[#F2A007]">npm run seed</code> avant de créer un
          article.
        </p>
      ) : (
        <form
          action="/api/admin/articles"
          method="post"
          encType="multipart/form-data"
          className="mt-8 space-y-5"
        >
          <input type="hidden" name="action" value="create" />

          <div>
            <label
              htmlFor="titleFr"
              className="mb-1 block text-sm font-medium text-gray-300"
            >
              Titre (FR) <span className="text-[#E84818]">*</span>
            </label>
            <input
              id="titleFr"
              name="titleFr"
              required
              minLength={5}
              maxLength={200}
              className="w-full rounded-xl border border-gray-800 bg-[#111112] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]"
            />
          </div>

          <div>
            <label
              htmlFor="slug"
              className="mb-1 block text-sm font-medium text-gray-300"
            >
              Slug{" "}
              <span className="text-gray-500">
                (facultatif, généré depuis le titre)
              </span>
            </label>
            <input
              id="slug"
              name="slug"
              maxLength={90}
              placeholder="mon-article"
              className="w-full rounded-xl border border-gray-800 bg-[#111112] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]"
            />
          </div>

          <div>
            <label
              htmlFor="contentFr"
              className="mb-1 block text-sm font-medium text-gray-300"
            >
              Contenu (FR) <span className="text-[#E84818]">*</span>
            </label>
            <RichTextEditor name="contentFr" />
            <p className="mt-1 text-xs text-gray-500">
              Titres, gras, listes, liens et images : mettez en forme votre
              article.
            </p>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label
                htmlFor="titleEn"
                className="mb-1 block text-sm font-medium text-gray-300"
              >
                Titre (EN)
              </label>
              <input
                id="titleEn"
                name="titleEn"
                maxLength={200}
                className="w-full rounded-xl border border-gray-800 bg-[#111112] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]"
              />
            </div>

            <div>
              <ImagePicker />

              <details className="mt-3">
                <summary className="cursor-pointer text-xs text-gray-500 transition-colors hover:text-gray-300">
                  Ou utiliser une URL d’image existante
                </summary>
                <input
                  id="imageUrl"
                  name="imageUrl"
                  type="url"
                  placeholder="https://…"
                  className="mt-2 w-full rounded-xl border border-gray-800 bg-[#111112] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]"
                />
              </details>
            </div>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            <div>
              <label
                htmlFor="categoryId"
                className="mb-1 block text-sm font-medium text-gray-300"
              >
                Rubrique <span className="text-[#E84818]">*</span>
              </label>
              <select
                id="categoryId"
                name="categoryId"
                required
                className="w-full rounded-xl border border-gray-800 bg-[#111112] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.nameFr}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="status"
                className="mb-1 block text-sm font-medium text-gray-300"
              >
                Statut
              </label>
              <select
                id="status"
                name="status"
                className="w-full rounded-xl border border-gray-800 bg-[#111112] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]"
              >
                <option value="DRAFT">Brouillon</option>
                <option value="PUBLISHED">Publié</option>
              </select>
            </div>

            <label className="flex items-end gap-3 pb-3 text-sm text-gray-300">
              <input
                type="checkbox"
                name="isFeatured"
                className="h-4 w-4 accent-[#E84818]"
              />
              À la une
            </label>
          </div>

          <button
            type="submit"
            className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
          >
            Enregistrer l&apos;article
          </button>
        </form>
      )}
    </div>
  );
}
