import type { Metadata } from "next";
import Header from "@/components/header";
import Footer from "@/components/footer";
import ArticleCard from "@/components/article-card";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import { connection } from "next/server";
import { and, or } from "@prisma/orm-postgres/orm-client";
import { db } from "@/lib/db";
import { withDbRetry } from "@/lib/db-retry";
import { readingTimeMinutes } from "@/lib/format";

export const instant = false;

export const metadata: Metadata = {
  title: "Recherche",
  description: "Recherchez un article, une rubrique ou un sujet sur VoixAfrica+.",
  alternates: { canonical: "/recherche" },
  robots: { index: false, follow: true },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await connection();

  const { q } = await searchParams;
  const query = (q ?? "").trim();

  const results =
    query.length >= 2
      ? await withDbRetry(async () =>
          db.orm.public.Article.where((article) =>
            and(
              article.status.eq("PUBLISHED"),
              or(
                article.titleFr.ilike(`%${query}%`),
                article.contentFr.ilike(`%${query}%`),
              ),
            ),
          )
            .include("category", (category) => category.select("nameFr"))
            .orderBy((article) => article.createdAt.desc())
            .limit(30)
            .all(),
        )
      : [];

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/recherche"
          kicker="Recherche"
          title="Trouver l'information."
          description="Un mot-clé, un sujet, un nom : parcourez les articles publiés par VoixAfrica+."
        >
          <form action="/recherche" method="get" className="mt-8 flex max-w-xl gap-3">
            <input
              name="q"
              defaultValue={query}
              placeholder="Rechercher…"
              aria-label="Rechercher"
              className="w-full rounded-full border border-gray-800 bg-[#0B0B0C] px-5 py-3 text-white outline-none transition-colors focus:border-[#F2A007]"
            />
            <button
              type="submit"
              className="shrink-0 rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
            >
              Chercher
            </button>
          </form>
        </PageHero>

        <section className="mx-auto max-w-7xl px-6 py-14">
          {query.length < 2 ? (
            <p className="text-gray-400">
              Saisissez au moins deux caractères pour lancer la recherche.
            </p>
          ) : results.length === 0 ? (
            <div className="rounded-2xl border border-gray-800 bg-[#111112] p-8">
              <p className="text-lg font-bold">
                Aucun résultat pour « {query} ».
              </p>
              <p className="mt-2 text-sm text-gray-400">
                Essayez un mot plus court, ou explorez les rubriques :
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {["actualites", "societe", "musique", "culture", "sport"].map(
                  (slug) => (
                    <a
                      key={slug}
                      href={`/rubriques/${slug}`}
                      className="rounded-full border border-gray-700 px-4 py-2 text-sm capitalize text-gray-300 hover:border-[#F2A007] hover:text-white"
                    >
                      {slug}
                    </a>
                  ),
                )}
              </div>
            </div>
          ) : (
            <>
              <p className="mb-8 text-sm text-gray-400">
                {results.length} résultat{results.length > 1 ? "s" : ""} pour «{" "}
                {query} »
              </p>
              <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                {results.map((article, index) => (
                  <Reveal key={article.id} delay={Math.min(index, 6) * 0.04}>
                    <ArticleCard
                      title={article.titleFr}
                      category={article.category?.nameFr ?? "Article"}
                      imageUrl={
                        article.imageUrl ??
                        "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800"
                      }
                      readTime={String(readingTimeMinutes(article.contentFr))}
                      slug={article.slug}
                    />
                  </Reveal>
                ))}
              </div>
            </>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
