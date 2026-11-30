import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import { db } from "@/lib/db";
import { withDbRetry } from "@/lib/db-retry";
import { HOF_DOMAINS } from "@/lib/site-content";
import { SITE_URL } from "@/lib/site";

export const instant = false;

export const metadata: Metadata = {
  title: "Hall of Fame Africa",
  description:
    "Les records et les exploits qui inscrivent l'Afrique dans l'histoire mondiale.",
  alternates: { canonical: `${SITE_URL}/hall-of-fame` },
};

const DOMAIN_COLORS: Record<string, string> = {
  Athlétisme: "from-[#E84818]/30",
  Football: "from-[#25D366]/20",
  Économie: "from-[#F2A007]/25",
  Littérature: "from-[#8B5CF6]/20",
  Environnement: "from-[#22C55E]/20",
};

export default async function HallOfFamePage({
  searchParams,
}: {
  searchParams: Promise<{ domaine?: string }>;
}) {
  const { domaine } = await searchParams;
  const active = domaine && HOF_DOMAINS.includes(domaine) ? domaine : "Tous";

  await connection();

  const allRecords = await withDbRetry(async () =>
    db.orm.public.HallOfFame.orderBy((record) => record.numero.asc()).all(),
  );

  const records =
    active === "Tous"
      ? allRecords
      : allRecords.filter((record) => record.domain === active);

  const countries = new Set(allRecords.map((record) => record.country));
  const domains = new Set(allRecords.map((record) => record.domain));

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/hall-of-fame"
          kicker="Mémoire des excellences"
          title="Hall of Fame Africa"
          description="Records officiels, performances historiques et distinctions : la trace laissée par le continent."
          image="https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&q=80&w=1800"
        >
          <div className="mt-8 flex flex-wrap gap-8">
            <div>
              <p className="text-3xl font-extrabold text-[#F2A007]">
                {allRecords.length}
              </p>
              <p className="text-xs uppercase tracking-widest text-gray-500">
                Records
              </p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-[#F2A007]">
                {countries.size}
              </p>
              <p className="text-xs uppercase tracking-widest text-gray-500">
                Pays
              </p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-[#F2A007]">
                {domains.size}
              </p>
              <p className="text-xs uppercase tracking-widest text-gray-500">
                Domaines
              </p>
            </div>
          </div>
        </PageHero>

        <section className="mx-auto max-w-7xl px-6 py-14">
          <div className="flex flex-wrap gap-2">
            {HOF_DOMAINS.map((domain) => (
              <Link
                key={domain}
                href={
                  domain === "Tous"
                    ? "/hall-of-fame"
                    : `/hall-of-fame?domaine=${encodeURIComponent(domain)}`
                }
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  active === domain
                    ? "border-[#E84818] bg-[#E84818]/15 text-white"
                    : "border-gray-800 text-gray-400 hover:border-[#F2A007] hover:text-white"
                }`}
              >
                {domain}
              </Link>
            ))}
          </div>

          {records.length === 0 ? (
            <p className="mt-8 rounded-2xl border border-gray-800 bg-[#111112] p-6 text-sm text-gray-400">
              Aucun record dans ce domaine pour le moment.
            </p>
          ) : (
            <div className="mt-8 grid gap-5 md:grid-cols-2">
              {records.map((record, index) => (
                <Reveal key={record.id} delay={Math.min(index, 6) * 0.04}>
                  <Link
                    href={`/hall-of-fame/${record.slug}`}
                    className="group relative block overflow-hidden rounded-3xl border border-gray-800 bg-gradient-to-br to-[#0B0B0C] p-6 transition-colors hover:border-[#E84818] md:p-8"
                  >
                    <div
                      className={`absolute inset-0 bg-gradient-to-br ${DOMAIN_COLORS[record.domain] ?? "from-white/5"} to-transparent opacity-70`}
                    />
                    <div className="relative">
                      {record.imageUrl && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={record.imageUrl}
                          alt={record.name}
                          loading="lazy"
                          className="mb-5 h-52 w-full rounded-2xl object-cover object-top"
                        />
                      )}
                      <div className="flex items-start justify-between gap-4">
                        <p className="text-xs font-bold uppercase tracking-[0.3em] text-gray-500">
                          {String(record.numero).padStart(2, "0")}
                        </p>
                        <p className="text-xs uppercase tracking-widest text-gray-400">
                          {record.country} · {record.domain}
                        </p>
                      </div>
                      <h2 className="mt-4 text-3xl font-extrabold tracking-tight">
                        {record.name}
                      </h2>
                      <p className="mt-2 text-sm text-gray-400">
                        {record.recordTitle}
                      </p>
                      <p className="mt-4 text-2xl font-extrabold text-[#F2A007]">
                        {record.recordValue}
                      </p>
                      <span className="mt-4 inline-block text-sm font-bold text-[#E84818]">
                        Voir la fiche et la source →
                      </span>
                    </div>
                  </Link>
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
