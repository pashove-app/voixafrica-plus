import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { db } from "@/lib/db";
import RichTextEditor from "@/components/admin/rich-text-editor";
import ImagePicker from "@/components/admin/image-picker";

export const instant = false;

const ERRORS: Record<string, string> = {
  champs: "Le titre et le contenu sont obligatoires.",
  slug: "Ce slug est déjà utilisé. Choisissez-en un autre.",
  categorie: "Choisissez une rubrique valide.",
  image: "Image refusée : format non pris en charge ou fichier supérieur à 5 Mo.",
  creation: "Les modifications n’ont pas pu être enregistrées. Réessayez.",
};

export default async function EditArticlePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await connection();

  const { id } = await params;
  const { error } = await searchParams;

  const [article, categories] = await Promise.all([
    db.orm.public.Article.where({ id }).first(),
    db.orm.public.Category.orderBy((category) => category.nameFr.asc()).all(),
  ]);

  if (!article) notFound();

  return (
    <div className="max-w-3xl">
      <Link
        href="/admin/articles"
        className="text-sm text-gray-400 transition-colors hover:text-white"
      >
        ← Retour aux articles
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold tracking-tight">
          Modifier l’article
        </h1>
        {article.status === "PUBLISHED" && (
          <Link
            href={`/articles/${article.slug}`}
            className="text-sm font-medium text-[#F2A007] hover:underline"
          >
            Voir sur le site →
          </Link>
        )}
      </div>

      {error && ERRORS[error] && (
        <p className="mt-6 rounded-xl border border-[#E84818]/40 bg-[#E84818]/10 px-4 py-3 text-sm text-[#E84818]">
          {ERRORS[error]}
        </p>
      )}

      <form
        action="/api/admin/articles"
        method="post"
        encType="multipart/form-data"
        className="mt-8 space-y-5"
      >
        <input type="hidden" name="action" value="update" />
        <input type="hidden" name="id" value={article.id} />
        <input type="hidden" name="imageUrl" value={article.imageUrl ?? ""} />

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
            defaultValue={article.titleFr}
            className="w-full rounded-xl border border-gray-800 bg-[#111112] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]"
          />
        </div>

        <div>
          <label
            htmlFor="slug"
            className="mb-1 block text-sm font-medium text-gray-300"
          >
            Slug
          </label>
          <input
            id="slug"
            name="slug"
            maxLength={90}
            defaultValue={article.slug}
            className="w-full rounded-xl border border-gray-800 bg-[#111112] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]"
          />
          <p className="mt-1 text-xs text-gray-500">
            L’adresse publique de l’article : /articles/{article.slug}
          </p>
        </div>

        <div>
          <label className="mb-1 block text-sm font-medium text-gray-300">
            Contenu (FR) <span className="text-[#E84818]">*</span>
          </label>
          <RichTextEditor name="contentFr" defaultValue={article.contentFr} />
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
              defaultValue={article.titleEn ?? ""}
              className="w-full rounded-xl border border-gray-800 bg-[#111112] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]"
            />
          </div>

          <div>
            <ImagePicker initialUrl={article.imageUrl} />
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
              defaultValue={article.categoryId}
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
              defaultValue={article.status}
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
              defaultChecked={article.isFeatured}
              className="h-4 w-4 accent-[#E84818]"
            />
            À la une
          </label>
        </div>

        <button
          type="submit"
          className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
        >
          Enregistrer les modifications
        </button>
      </form>
    </div>
  );
}
