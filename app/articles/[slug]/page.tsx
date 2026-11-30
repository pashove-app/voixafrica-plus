import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import Header from "@/components/header";
import Footer from "@/components/footer";
import ArticleActions from "@/components/article-actions";
import AdSlot from "@/components/ad-slot";
import CommentForm from "@/components/comment-form";
import ViewTracker from "@/components/view-tracker";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import ParallaxMedia from "@/components/motion/parallax-media";
import {
  getApprovedComments,
  getArticleBySlug,
  getReactionCounts,
} from "@/lib/articles";
import { formatDate, readingTimeMinutes } from "@/lib/format";
import {
  looksLikeHtml,
  sanitizeArticleHtml,
  stripHtml,
} from "@/lib/sanitize";
import StructuredData from "@/components/structured-data";
import { SITE_LOGO, SITE_NAME, SITE_URL } from "@/lib/site";
import { getLocale } from "@/lib/locale.server";
import { getMessages } from "@/lib/i18n";

type PageProps = { params: Promise<{ slug: string }> };

// Cette route lit en base pour renvoyer un vrai 404 et des métadonnées
// exactes : on accepte explicitement un rendu bloquant côté serveur.
export const instant = false;

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;

  // Metadata lue en base : on force la résolution à la requête.
  await connection();

  const article = await getArticleBySlug(slug);
  const locale = await getLocale();

  if (!article) notFound();

  const localizedTitle =
    locale === "en" && article.titleEn ? article.titleEn : article.titleFr;
  const localizedContent =
    locale === "en" && article.contentEn
      ? article.contentEn
      : article.contentFr;
  const description = stripHtml(localizedContent).slice(0, 155) + "…";

  const url = `${SITE_URL}/articles/${article.slug}`;
  const images = article.imageUrl
    ? [{ url: article.imageUrl, alt: localizedTitle }]
    : [
        {
          url: "/brand/og-default.jpg",
          width: 1200,
          height: 630,
          alt: "VoixAfrica+",
        },
      ];

  return {
    title: localizedTitle,
    description,
    alternates: { canonical: url },
    authors: [{ name: article.author?.name ?? SITE_NAME }],
    openGraph: {
      title: localizedTitle,
      description,
      type: "article",
      url,
      siteName: SITE_NAME,
      locale: locale === "en" ? "en_US" : "fr_FR",
      images,
      publishedTime: article.publishedAt?.toISOString(),
      modifiedTime: article.createdAt.toISOString(),
      section:
        locale === "en" && article.category?.nameEn
          ? article.category.nameEn
          : article.category?.nameFr,
    },
    twitter: {
      card: "summary_large_image",
      title: localizedTitle,
      description,
      images: article.imageUrl ? [article.imageUrl] : ["/brand/og-default.jpg"],
    },
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;

  // Cache Components : lecture en base à la requête, jamais au prerendering.
  await connection();

  const article = await getArticleBySlug(slug);
  const locale = await getLocale();
  if (!article) notFound();

  const messages = getMessages(locale);
  const useEnglish = locale === "en" && Boolean(article.titleEn);
  const title = useEnglish ? article.titleEn! : article.titleFr;
  const content =
    locale === "en" && article.contentEn
      ? article.contentEn
      : article.contentFr;
  const categoryName =
    locale === "en" && article.category?.nameEn
      ? article.category.nameEn
      : (article.category?.nameFr ?? "Rubrique");

  const [reactions, comments] = await Promise.all([
    getReactionCounts(article.id),
    getApprovedComments(article.id),
  ]);

  const isRichContent = looksLikeHtml(content);
  const safeHtml = isRichContent ? sanitizeArticleHtml(content) : "";

  const paragraphs = content
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);

  const articleUrl = `${SITE_URL}/articles/${article.slug}`;
  const publishedIso = (article.publishedAt ?? article.createdAt).toISOString();

  const newsArticleLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline: title.slice(0, 110),
    description: stripHtml(content).slice(0, 200),
    image: article.imageUrl ? [article.imageUrl] : [SITE_LOGO],
    datePublished: publishedIso,
    dateModified: article.createdAt.toISOString(),
    inLanguage: locale === "en" ? "en-US" : "fr-FR",
    articleSection: categoryName,
    url: articleUrl,
    mainEntityOfPage: { "@type": "WebPage", "@id": articleUrl },
    author: [
      {
        "@type": "Person",
        name: article.author?.name ?? SITE_NAME,
      },
    ],
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
      logo: { "@type": "ImageObject", url: SITE_LOGO },
    },
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: locale === "en" ? "Home" : "Accueil",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: categoryName,
        item: article.category
          ? `${SITE_URL}/rubriques/${article.category.slug}`
          : SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: title,
        item: articleUrl,
      },
    ],
  };

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />
      <ViewTracker slug={article.slug} />
      <StructuredData data={newsArticleLd} />
      <StructuredData data={breadcrumbLd} />

      <main>
        <article>
          {/* Visuel principal */}
          <ParallaxMedia className="relative h-[46vh] min-h-[300px] w-full" distance={70}>
            {article.imageUrl ? (
              <img
                src={article.imageUrl}
                alt={title}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full bg-[#1A1A1A]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/50 to-transparent" />
          </ParallaxMedia>

          {/* En-tête éditorial */}
          <header className="relative z-10 mx-auto -mt-32 max-w-4xl px-6">
            <Reveal y={30}>
            <nav
              aria-label="Fil d'Ariane"
              className="mb-6 flex flex-wrap items-center gap-2 text-xs uppercase tracking-widest text-gray-400"
            >
              <Link href="/" className="transition-colors hover:text-white">
                Accueil
              </Link>
              <span aria-hidden>›</span>
              <span className="text-[#F2A007]">{categoryName}</span>
            </nav>

            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight md:text-6xl">
              {title}
            </h1>

            <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-gray-400">
              <span className="font-medium text-white">
                {messages.article.by} {article.author?.name ?? "VoixAfrica+"}
              </span>
              <span aria-hidden>·</span>
              <time dateTime={article.publishedAt?.toISOString()}>
                {formatDate(
                  article.publishedAt ?? article.createdAt,
                  locale,
                )}
              </time>
              <span aria-hidden>·</span>
              <span>
                {readingTimeMinutes(content)} {messages.article.reading}
              </span>
              <span aria-hidden>·</span>
              <span>
                {article.views} {messages.article.views}
              </span>
            </div>
            </Reveal>
          </header>

          {/* Corps de l'article */}
          <div className="mx-auto mt-14 max-w-3xl px-6">
            {isRichContent ? (
              <div
                className="article-content"
                dangerouslySetInnerHTML={{ __html: safeHtml }}
              />
            ) : (
              <div className="space-y-6 text-lg leading-relaxed text-gray-300 md:text-xl">
                {paragraphs.map((paragraph, index) => (
                  <Reveal key={index} y={22} delay={0}>
                    <p>{paragraph}</p>
                  </Reveal>
                ))}
              </div>
            )}

            <Reveal y={24}>
              <ArticleActions
                slug={article.slug}
                title={title}
                initialCounts={reactions}
              />
            </Reveal>

            <AdSlot placement="ARTICLE_END" className="mt-12" />

            {/* Commentaires modérés */}
            <Reveal>
            <section className="mt-14 border-t border-gray-800 pt-10">
              <h2 className="text-2xl font-extrabold uppercase tracking-tight">
                {messages.article.comments}
                <span className="ml-3 align-middle text-sm font-bold text-[#F2A007]">
                  {comments.length}
                </span>
              </h2>

              {comments.length === 0 ? (
                <p className="mt-4 text-gray-400">
                  {messages.article.noComments}
                </p>
              ) : (
                <ul className="mt-6 space-y-4">
                  {comments.map((comment) => (
                    <li
                      key={comment.id}
                      className="rounded-2xl border border-gray-800 bg-[#111112] p-5"
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E84818]/20 text-sm font-bold text-[#E84818]">
                          {comment.authorName.slice(0, 1).toUpperCase()}
                        </span>
                        <div>
                          <p className="text-sm font-bold text-white">
                            {comment.authorName}
                          </p>
                          <p className="text-xs text-gray-500">
                            {formatDate(comment.createdAt)}
                          </p>
                        </div>
                      </div>
                      <p className="mt-3 whitespace-pre-line text-gray-300">
                        {comment.content}
                      </p>
                    </li>
                  ))}
                </ul>
              )}

              <div className="mt-10 rounded-3xl border border-gray-800 bg-[#111112] p-6 md:p-8">
                <h3 className="text-lg font-bold">
                  {messages.article.leaveComment}
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  {messages.article.emailNote}
                </p>
                <CommentForm slug={article.slug} />
              </div>
            </section>
            </Reveal>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
