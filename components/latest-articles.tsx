import { connection } from "next/server";
import { db } from "@/lib/db";
import { withDbRetry } from "@/lib/db-retry";
import ArticleCard from "./article-card";
import { getLocale } from "@/lib/locale.server";
import { getMessages } from "@/lib/i18n";
import { readingTimeMinutes } from "@/lib/format";

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800";

/**
 * Composant serveur asynchrone : il lit les derniers articles publiés.
 * Il est rendu dans une frontière <Suspense> (voir app/page.tsx), comme
 * l'exige Cache Components dans Next 16.
 */
export default async function LatestArticles() {
  if (!process.env["DATABASE_URL"]) {
    return (
      <div className="col-span-full rounded-2xl border border-[#E84818]/40 bg-[#1A1A1A] p-8 text-center">
        <p className="text-lg font-bold text-white">Base de données non connectée</p>
        <p className="mt-2 text-sm text-gray-400">
          Ajoute <code className="text-[#F2A007]">DATABASE_URL</code> dans le fichier{" "}
          <code className="text-[#F2A007]">.env</code> à la racine du projet, puis relance{" "}
          <code className="text-[#F2A007]">npm run dev</code>.
        </p>
      </div>
    );
  }

  // Cache Components : on exclut cette lecture du prerendering statique.
  // Sans ça, Next lève une erreur sur `crypto.randomUUID()` utilisé par le
  // driver Prisma pendant la génération de la page.
  await connection();

  const locale = await getLocale();
  const messages = getMessages(locale);

  const articles = await withDbRetry(async () =>
    db.orm.public.Article.where({ status: "PUBLISHED" })
      .include("category")
      .orderBy((article) => article.createdAt.desc())
      .limit(3)
      .all(),
  );

  if (articles.length === 0) {
    return (
      <div className="col-span-full rounded-2xl border border-gray-800 bg-[#1A1A1A] p-8 text-center">
        <p className="text-lg text-white">Aucun article publié pour le moment.</p>
        <p className="mt-2 text-sm text-gray-500">
          Lance <code className="text-[#F2A007]">npm run seed</code> pour insérer les articles
          de démonstration.
        </p>
      </div>
    );
  }

  return (
    <>
      {articles.map((article) => {
        const content =
          locale === "en" && article.contentEn
            ? article.contentEn
            : article.contentFr;

        return (
          <ArticleCard
            key={article.id}
            title={
              locale === "en" && article.titleEn
                ? article.titleEn
                : article.titleFr
            }
            category={
              locale === "en" && article.category.nameEn
                ? article.category.nameEn
                : article.category.nameFr
            }
            imageUrl={article.imageUrl ?? FALLBACK_IMAGE}
            readTime={String(readingTimeMinutes(content))}
            slug={article.slug}
            byLabel={messages.article.by}
          />
        );
      })}
    </>
  );
}
