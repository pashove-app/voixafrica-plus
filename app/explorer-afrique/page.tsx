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
import { COUNTRY_REGIONS } from "@/lib/site-content";
import { SITE_URL } from "@/lib/site";

export const instant = false;

export const metadata: Metadata = {
  title: "Explorer l'Afrique",
  description:
    "Parcourez les 54 pays du continent : actualités, cultures, records et récits.",
  alternates: { canonical: `${SITE_URL}/explorer-afrique` },
};

export default async function ExploreAfricaPage({
  searchParams,
}: {
  searchParams: Promise<{ region?: string }>;
}) {
  const { region } = await searchParams;
  const active =
    region && COUNTRY_REGIONS.includes(region) ? region : "Toutes";

  await connection();

  const allCountries = await withDbRetry(async () =>
    db.orm.public.Country.orderBy((country) => country.name.asc()).all(),
  );

  const countries =
    active === "Toutes"
      ? allCountries
      : allCountries.filter((country) => country.region === active);

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/explorer-afrique"
          kicker="Géographie"
          title="Explorer l'Afrique."
          description="54 pays, une infinité de récits. Choisissez un pays pour découvrir ses actualités, sa culture et ses records."
          image="https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=1800"
        >
          <div className="mt-8 flex flex-wrap gap-8">
            <div>
              <p className="text-3xl font-extrabold text-[#F2A007]">
                {allCountries.length}
              </p>
              <p className="text-xs uppercase tracking-widest text-gray-500">
                Pays
              </p>
            </div>
            <div>
              <p className="text-3xl font-extrabold text-[#F2A007]">5</p>
              <p className="text-xs uppercase tracking-widest text-gray-500">
                Régions
              </p>
            </div>
          </div>
        </PageHero>

        <section className="mx-auto max-w-7xl px-6 py-14">
          <div className="flex flex-wrap gap-2">
            {COUNTRY_REGIONS.map((item) => (
              <Link
                key={item}
                href={
                  item === "Toutes"
                    ? "/explorer-afrique"
                    : `/explorer-afrique?region=${encodeURIComponent(item)}`
                }
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  active === item
                    ? "border-[#E84818] bg-[#E84818]/15 text-white"
                    : "border-gray-800 text-gray-400 hover:border-[#F2A007] hover:text-white"
                }`}
              >
                {item}
              </Link>
            ))}
          </div>

          <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {countries.map((country, index) => (
              <Reveal key={country.id} delay={Math.min(index, 8) * 0.02}>
                <Link
                  href={`/pays/${country.slug}`}
                  className="group flex h-full flex-col justify-between rounded-2xl border border-gray-800 bg-[#111112] p-5 transition-colors hover:border-[#E84818]"
                >
                  <div>
                    <p className="text-xs uppercase tracking-widest text-gray-500">
                      {country.region}
                    </p>
                    <p className="mt-2 text-lg font-bold group-hover:text-white">
                      {country.name}
                    </p>
                  </div>
                  <span className="mt-4 text-xs font-bold text-[#E84818]">
                    Découvrir →
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
