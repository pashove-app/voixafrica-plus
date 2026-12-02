import Link from "next/link";
import { ArrowUpRight, Music2, Trophy } from "lucide-react";
import { categoryImage } from "@/lib/category-images";
import { gradientByKey } from "@/lib/gradients";
import { getFeaturedArticles, type FeaturedArticle } from "@/lib/featured";
import { getLocale } from "@/lib/locale.server";
import { getMessages } from "@/lib/i18n";

function FeaturedCard({
  article,
  locale,
  large,
}: {
  article: FeaturedArticle;
  locale: "fr" | "en";
  large: boolean;
}) {
  const title =
    locale === "en" && article.titleEn ? article.titleEn : article.titleFr;
  const category =
    locale === "en" && article.categoryEn
      ? article.categoryEn
      : article.categoryFr;
  const excerpt =
    locale === "en" && article.excerptEn
      ? article.excerptEn
      : article.excerptFr;
  const image =
    article.imageUrl ||
    categoryImage(article.categorySlug) ||
    "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=1200";
  const views = new Intl.NumberFormat(
    locale === "en" ? "en-GB" : "fr-FR",
  ).format(article.views);

  return (
    <Link
      href={`/articles/${article.slug}`}
      className={`group relative isolate flex h-full flex-col justify-end overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#111112] ${
        large
          ? "min-h-[480px] p-6 md:min-h-[560px] md:p-9 lg:min-h-[560px]"
          : "min-h-[260px] p-5 md:min-h-[268px] md:p-6"
      }`}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={image}
        alt=""
        loading={large ? "eager" : "lazy"}
        className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-[1200ms] ease-out group-hover:scale-[1.06]"
      />
      <div
        className={`absolute inset-0 -z-10 bg-gradient-to-t ${article.gradient.overlay}`}
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/25 to-transparent" />

      <div className="flex items-start justify-between gap-3">
        <span
          className={`rounded-full px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] ${article.gradient.accent}`}
        >
          {category}
        </span>
        <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-black/20 text-white opacity-0 backdrop-blur transition-all duration-300 group-hover:opacity-100">
          <ArrowUpRight size={16} />
        </span>
      </div>

      <div className="mt-auto pt-16">
        <h3
          className={`font-extrabold leading-[1.02] tracking-tight text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.35)] ${
            large
              ? "max-w-3xl text-3xl sm:text-4xl md:text-6xl"
              : "max-w-md text-2xl md:text-[1.7rem]"
          }`}
        >
          {title}
        </h3>

        {large && (
          <p className="mt-4 line-clamp-2 max-w-2xl text-sm leading-relaxed text-white/80 md:text-base">
            {excerpt}…
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold uppercase tracking-[0.16em] text-white/65">
          <span>{article.readingTime} min</span>
          <span aria-hidden>·</span>
          <span>
            {views} {locale === "en" ? "views" : "vues"}
          </span>
        </div>
      </div>
    </Link>
  );
}

const DISCOVERY_CATEGORIES = [
  { name: "Musique", slug: "musique", gradient: "amber" },
  { name: "Sport", slug: "sport", gradient: "emerald" },
] as const;

function DiscoveryCard({
  category,
}: {
  category: (typeof DISCOVERY_CATEGORIES)[number];
}) {
  const gradient = gradientByKey(category.gradient);
  const tint =
    category.gradient === "amber"
      ? "from-[#F2A007]/45"
      : "from-[#0E7A5F]/45";
  const CategoryIcon = category.slug === "musique" ? Music2 : Trophy;
  return (
    <Link
      href={`/rubriques/${category.slug}`}
      className="group relative isolate flex h-full min-h-[260px] flex-col justify-end overflow-hidden rounded-[1.75rem] border border-white/10 bg-[#111112] p-6 transition-transform duration-500 hover:scale-[1.01]"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={categoryImage(category.slug)}
        alt=""
        loading="lazy"
        className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-[1200ms] group-hover:scale-[1.06]"
      />
      <div
        className={`absolute inset-0 -z-10 bg-gradient-to-t ${tint} via-transparent to-transparent`}
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/25 to-transparent" />
      <CategoryIcon
        size={150}
        strokeWidth={0.8}
        className="pointer-events-none absolute -right-5 top-3 -z-10 text-white/15"
      />
      <span
        className={`self-start rounded-full px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] ${gradient.accent}`}
      >
        Rubrique
      </span>
      <h3 className="mt-3 text-2xl font-extrabold tracking-tight text-white">
        {category.name}
      </h3>
      <p className="mt-1 text-[11px] font-bold uppercase tracking-[0.16em] text-white/65">
        Explorer la rubrique →
      </p>
    </Link>
  );
}

export default async function HomeFeatured() {
  const [articles, locale] = await Promise.all([
    getFeaturedArticles(),
    getLocale(),
  ]);

  if (articles.length === 0) return null;

  const messages = getMessages(locale);
  const [first, ...rest] = articles;
  const discoveries: (typeof DISCOVERY_CATEGORIES)[number][] = [];
  for (const category of DISCOVERY_CATEGORIES) {
    if (rest.length + discoveries.length >= 2) break;
    discoveries.push(category);
  }
  const sideCount = rest.length + discoveries.length;

  return (
    <section className="mx-auto max-w-7xl px-4 pb-10 pt-7 md:px-6 md:pb-14 md:pt-10">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.3em] text-[#F2A007]">
            <span className="h-px w-8 bg-[#E84818]" />
            {locale === "en" ? "Featured" : "Sélection de la rédaction"}
          </p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight md:text-4xl">
            {locale === "en" ? "Top stories" : "À la une"}
          </h2>
        </div>
        <Link
          href="/rubriques/actualites"
          className="group inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-gray-400 transition-colors hover:text-white"
        >
          {locale === "en" ? "All news" : "Toutes les actualités"}
          <ArrowUpRight
            size={15}
            className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      <div
        className={`grid gap-4 ${
          sideCount > 0 ? "lg:grid-cols-[1.45fr_1fr]" : ""
        }`}
      >
        <div className="va-fade-up h-full">
          <FeaturedCard article={first} locale={locale} large />
        </div>

        {sideCount > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            {rest.slice(0, 2).map((article, index) => (
              <div
                key={article.id}
                className="va-fade-up"
                style={{ animationDelay: `${120 + index * 90}ms` }}
              >
                <FeaturedCard article={article} locale={locale} large={false} />
              </div>
            ))}
            {discoveries.map((category, index) => (
              <div
                key={category.slug}
                className="va-fade-up"
                style={{
                  animationDelay: `${120 + (rest.length + index) * 90}ms`,
                }}
              >
                <DiscoveryCard category={category} />
              </div>
            ))}
          </div>
        )}
      </div>

      {articles.length === 1 && (
        <p className="sr-only">
          {messages.home.featured} — une seule actualité publiée.
        </p>
      )}
    </section>
  );
}
