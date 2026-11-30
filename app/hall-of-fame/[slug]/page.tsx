import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import { db } from "@/lib/db";
import { withDbRetry } from "@/lib/db-retry";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { richTextToHtml } from "@/lib/sanitize";

export const instant = false;

type PageProps = { params: Promise<{ slug: string }> };

async function findRecord(slug: string) {
  return withDbRetry(async () =>
    db.orm.public.HallOfFame.where({ slug }).first(),
  );
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  await connection();

  const record = await findRecord(slug);
  if (!record) return { title: "Fiche introuvable" };

  return {
    title: `${record.name} — ${record.recordTitle}`,
    description: `${record.name} (${record.country}) : ${record.recordValue}. ${record.recordTitle} — Hall of Fame VoixAfrica+.`,
    alternates: { canonical: `${SITE_URL}/hall-of-fame/${record.slug}` },
    openGraph: {
      title: `${record.name} — ${record.recordTitle}`,
      description: `${record.recordValue} · ${record.country}`,
      url: `${SITE_URL}/hall-of-fame/${record.slug}`,
      siteName: SITE_NAME,
      locale: "fr_FR",
      images: record.imageUrl
        ? [{ url: record.imageUrl, alt: record.name }]
        : undefined,
    },
  };
}

export default async function RecordPage({ params }: PageProps) {
  const { slug } = await params;
  await connection();

  const record = await findRecord(slug);
  if (!record) notFound();

  const all = await withDbRetry(async () =>
    db.orm.public.HallOfFame.orderBy((item) => item.numero.asc()).all(),
  );

  const related = all
    .filter((item) => item.slug !== record.slug && item.domain === record.domain)
    .slice(0, 2);
  const fallback = all.filter((item) => item.slug !== record.slug).slice(0, 3);
  const suggestions = related.length > 0 ? related : fallback;

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/hall-of-fame"
          kicker={`${record.country} · ${record.domain}`}
          title={record.name}
          description={record.recordTitle}
        >
          <p className="mt-6 text-4xl font-extrabold text-[#F2A007] md:text-6xl">
            {record.recordValue}
          </p>
        </PageHero>

        <section className="mx-auto max-w-4xl px-6 py-14">
          <div
            className={
              record.imageUrl
                ? "grid gap-8 md:grid-cols-[260px_1fr] md:items-start"
                : ""
            }
          >
            {record.imageUrl && (
              <Reveal>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={record.imageUrl}
                  alt={record.name}
                  className="h-80 w-full rounded-3xl border border-gray-800 object-cover object-top md:sticky md:top-24"
                />
              </Reveal>
            )}
            <Reveal>
              <div
                className="article-content"
                dangerouslySetInnerHTML={{
                  __html: richTextToHtml(record.description),
                }}
              />
            </Reveal>
          </div>

          <Reveal delay={0.1}>
            <a
              href={record.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-10 inline-flex items-center gap-2 rounded-full bg-[#E84818] px-7 py-4 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
            >
              Source officielle →
            </a>
          </Reveal>

          <div className="mt-14">
            <h2 className="text-sm font-bold uppercase tracking-[0.3em] text-gray-500">
              À découvrir aussi
            </h2>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {suggestions.map((item) => (
                <Link
                  key={item.id}
                  href={`/hall-of-fame/${item.slug}`}
                  className="rounded-2xl border border-gray-800 bg-[#111112] p-5 transition-colors hover:border-[#E84818]"
                >
                  <p className="text-xs uppercase tracking-widest text-gray-500">
                    {item.country} · {item.domain}
                  </p>
                  <p className="mt-2 text-lg font-bold">{item.name}</p>
                  <p className="mt-1 text-sm font-bold text-[#F2A007]">
                    {item.recordValue}
                  </p>
                </Link>
              ))}
            </div>
          </div>

          <Link
            href="/hall-of-fame"
            className="mt-12 inline-block text-sm text-gray-400 hover:text-white"
          >
            ← Tous les records
          </Link>
        </section>
      </main>

      <Footer />
    </div>
  );
}
