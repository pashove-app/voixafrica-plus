import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageHero from "@/components/page-hero";
import ArticleCard from "@/components/article-card";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import { db } from "@/lib/db";
import { withDbRetry } from "@/lib/db-retry";
import { readingTimeMinutes } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { richTextToHtml, stripHtml } from "@/lib/sanitize";

export const instant = false;

type PageProps = { params: Promise<{ slug: string }> };

async function findCountry(slug: string) {
  return withDbRetry(async () =>
    db.orm.public.Country.where({ slug }).first(),
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  await connection();

  const country = await findCountry(slug);
  if (!country) return { title: "Pays introuvable" };

  return {
    title: country.name,
    description: stripHtml(country.description).slice(0, 160),
    alternates: { canonical: `${SITE_URL}/pays/${country.slug}` },
    openGraph: {
      title: `${country.name} — VoixAfrica+`,
      description: stripHtml(country.description).slice(0, 160),
      url: `${SITE_URL}/pays/${country.slug}`,
      siteName: "VoixAfrica+",
      locale: "fr_FR",
    },
  };
}

export default async function CountryPage({ params }: PageProps) {
  const { slug } = await params;
  await connection();

  const country = await findCountry(slug);
  if (!country) notFound();

  const [articles, records] = await withDbRetry(async () =>
    Promise.all([
      db.orm.public.Article.where({ status: "PUBLISHED" })
        .include("category", (category) => category.select("nameFr"))
        .orderBy((article) => article.createdAt.desc())
        .limit(3)
        .all(),
      db.orm.public.HallOfFame.where({ country: country.name })
        .orderBy((record) => record.numero.asc())
        .all(),
    ]),
  );

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/pays"
          kicker={country.region}
          title={country.name}
          description={stripHtml(country.description)}
          image="https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=1800"
        />

        <section className="mx-auto max-w-4xl px-6 pt-12">
          <div
            className="article-content"
            dangerouslySetInnerHTML={{
              __html: richTextToHtml(country.description),
            }}
          />
        </section>

        <section className="mx-auto max-w-7xl px-6 py-14">
          <h2 className="text-xl font-extrabold uppercase tracking-wide">
            À lire sur le continent
          </h2>

          <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article, index) => (
              <Reveal key={article.id} delay={index * 0.05}>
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

          {records.length > 0 && (
            <div className="mt-16">
              <h2 className="text-xl font-extrabold uppercase tracking-wide">
                Hall of Fame — {country.name}
              </h2>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {records.map((record) => (
                  <Link
                    key={record.id}
                    href={`/hall-of-fame/${record.slug}`}
                    className="rounded-2xl border border-gray-800 bg-[#111112] p-5 transition-colors hover:border-[#E84818]"
                  >
                    <p className="text-xs uppercase tracking-widest text-gray-500">
                      {record.domain}
                    </p>
                    <p className="mt-2 text-lg font-bold">{record.name}</p>
                    <p className="mt-1 text-sm font-bold text-[#F2A007]">
                      {record.recordValue}
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <Link
            href="/explorer-afrique"
            className="mt-12 inline-block text-sm text-gray-400 hover:text-white"
          >
            ← Explorer les 54 pays
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
