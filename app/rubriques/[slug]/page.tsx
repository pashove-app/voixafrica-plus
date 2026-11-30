import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import Header from "@/components/header";
import Footer from "@/components/footer";
import ArticleCard from "@/components/article-card";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import ParallaxMedia from "@/components/motion/parallax-media";
import BrandWatermark from "@/components/brand-watermark";
import { categoryImage } from "@/lib/category-images";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { db } from "@/lib/db";
import { withDbRetry } from "@/lib/db-retry";
import { readingTimeMinutes } from "@/lib/format";
import { getLocale } from "@/lib/locale.server";
import { getMessages } from "@/lib/i18n";

export const instant = false;

type PageProps = { params: Promise<{ slug: string }> };

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  await connection();

  const category = await withDbRetry(async () =>
    db.orm.public.Category.where({ slug }).first(),
  );
  if (!category) notFound();

  const locale = await getLocale();
  const name =
    locale === "en" && category.nameEn ? category.nameEn : category.nameFr;
  const url = `${SITE_URL}/rubriques/${category.slug}`;
  const description =
    locale === "en"
      ? `All the ${name.toLowerCase()} news on VoixAfrica+: analysis, reporting and stories from the continent.`
      : `Toute l'actualité ${category.nameFr.toLowerCase()} sur VoixAfrica+ : analyses, reportages et récits du continent.`;

  return {
    title: name,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: `${name} — VoixAfrica+`,
      description,
      url,
      siteName: SITE_NAME,
      locale: locale === "en" ? "en_US" : "fr_FR",
      images: [{ url: categoryImage(category.slug), alt: name }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${name} — VoixAfrica+`,
      description,
      images: [categoryImage(category.slug)],
    },
  };
}

export default async function RubriquePage({ params }: PageProps) {
  const { slug } = await params;
  await connection();

  const category = await db.orm.public.Category.where({ slug }).first();
  if (!category) notFound();

  const locale = await getLocale();
  const messages = getMessages(locale);
  const categoryName =
    locale === "en" && category.nameEn ? category.nameEn : category.nameFr;

  const [articles, categories] = await withDbRetry(async () =>
    Promise.all([
      db.orm.public.Article.where({
        categoryId: category.id,
        status: "PUBLISHED",
      })
        .include("category", (branch) => branch.select("nameFr", "nameEn"))
        .orderBy((article) => article.createdAt.desc())
        .all(),
      db.orm.public.Category.orderBy((row) => row.nameFr.asc()).all(),
    ]),
  );

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <section className="relative min-h-[440px] overflow-hidden border-b border-gray-800">
          <ParallaxMedia className="absolute inset-0" distance={70}>
            <img
              src={categoryImage(category.slug)}
              alt=""
              className="h-full w-full object-cover"
            />
          </ParallaxMedia>
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/80 to-[#0B0B0C]/35" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(232,72,24,0.28),transparent_60%)]" />
          <BrandWatermark
            className="pointer-events-none absolute -right-8 top-6 h-56 w-56 rotate-6 md:h-96 md:w-96"
            opacity={0.14}
          />

          <div className="relative mx-auto max-w-7xl px-6 py-20 md:py-28">
            <Reveal>
              <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F2A007]">
                {messages.category.kicker}
              </p>
              <h1 className="mt-4 text-5xl font-extrabold tracking-tight md:text-7xl">
                {categoryName}
              </h1>
              <p className="mt-4 max-w-xl text-gray-400">
                {articles.length} {messages.category.published} —{" "}
                {messages.category.intro}
              </p>
            </Reveal>

            <div className="mt-10 flex flex-wrap gap-2">
              {categories.map((item) => (
                <Link
                  key={item.id}
                  href={`/rubriques/${item.slug}`}
                  className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                    item.slug === category.slug
                      ? "border-[#E84818] bg-[#E84818]/15 text-[#F5F1E8]"
                      : "border-gray-800 text-gray-400 hover:border-[#F2A007] hover:text-white"
                  }`}
                >
                  {locale === "en" && item.nameEn ? item.nameEn : item.nameFr}
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-16">
          {articles.length === 0 ? (
            <p className="rounded-2xl border border-gray-800 bg-[#111112] p-8 text-gray-400">
              {messages.category.empty}
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {articles.map((article, index) => (
                <Reveal key={article.id} delay={Math.min(index, 5) * 0.06}>
                  <ArticleCard
                    title={
                      locale === "en" && article.titleEn
                        ? article.titleEn
                        : article.titleFr
                    }
                    category={
                      locale === "en" && article.category?.nameEn
                        ? article.category.nameEn
                        : (article.category?.nameFr ?? category.nameFr)
                    }
                    imageUrl={
                      article.imageUrl ??
                      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=800"
                    }
                    readTime={String(
                      readingTimeMinutes(
                        locale === "en" && article.contentEn
                          ? article.contentEn
                          : article.contentFr,
                      ),
                    )}
                    slug={article.slug}
                    byLabel={messages.article.by}
                  />
                </Reveal>
              ))}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </div>
  );
}
