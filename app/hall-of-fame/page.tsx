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

const DOMAIN_OVERLAYS: Record<string, string> = {
  Athlétisme: "from-[#E84818]/90 via-[#7A1F09]/45",
  Football: "from-[#0E7A5F]/90 via-[#073B2E]/45",
  Économie: "from-[#F2A007]/85 via-[#5C3A00]/40",
  Littérature: "from-[#5B21B6]/90 via-[#2E1065]/45",
  Environnement: "from-[#0E7A5F]/85 via-[#073B2E]/40",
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
                    className="group relative flex min-h-[390px] flex-col justify-end overflow-hidden rounded-3xl border border-gray-800 bg-[#111112] p-6 transition-all hover:border-[#E84818] md:min-h-[430px] md:p-8"
                  >
                    {record.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={record.imageUrl}
                        alt={record.name}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-[1200ms] group-hover:scale-[1.05]"
                      />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-[#1A1A1A] to-[#0B0B0C]">
                        <span className="absolute right-6 top-24 text-[7rem] font-black leading-none text-white/[0.06] md:text-[9rem]">
                          {record.name
                            .split(" ")
                            .slice(0, 2)
                            .map((part) => part.charAt(0))
                            .join("")}
                        </span>
                      </div>
                    )}
                    <div
                      className={`absolute inset-0 bg-gradient-to-t ${DOMAIN_OVERLAYS[record.domain] ?? "from-[#0B0B0C]/90 via-[#0B0B0C]/40"} to-transparent`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-transparent to-transparent" />

                    <div className="relative flex items-start justify-between gap-4">
                      <span className="rounded-full border border-white/20 bg-black/25 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-white/80 backdrop-blur">
                        Record {String(record.numero).padStart(2, "0")}
                      </span>
                      <p className="text-right text-[10px] font-bold uppercase tracking-widest text-white/70">
                        {record.country} · {record.domain}
                      </p>
                    </div>

                    <div className="relative mt-auto pt-16">
                      <h2 className="text-3xl font-extrabold tracking-tight text-white drop-shadow-lg md:text-4xl">
                        {record.name}
                      </h2>
                      <p className="mt-2 text-sm text-white/75">
                        {record.recordTitle}
                      </p>
                      <p className="mt-3 text-2xl font-extrabold text-[#F2A007] md:text-3xl">
                        {record.recordValue}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-white transition-transform group-hover:translate-x-0.5">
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
