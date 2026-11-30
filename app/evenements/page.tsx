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
import { SITE_URL } from "@/lib/site";
import { stripHtml } from "@/lib/sanitize";

export const instant = false;

export const metadata: Metadata = {
  title: "Événements",
  description:
    "Concerts, festivals, conférences et grands rendez-vous du continent, sélectionnés par VoixAfrica+.",
  alternates: { canonical: `${SITE_URL}/evenements` },
};

const CATEGORIES = ["Tous", "Musique", "Sport", "Culture", "Business", "Tech", "Événement"];

export default async function EventsPage({
  searchParams,
}: {
  searchParams: Promise<{ categorie?: string }>;
}) {
  const { categorie } = await searchParams;
  const active =
    categorie && CATEGORIES.includes(categorie) ? categorie : "Tous";

  await connection();

  const allEvents = await withDbRetry(async () =>
    db.orm.public.Event.orderBy((event) => event.createdAt.asc()).all(),
  );

  const events =
    active === "Tous"
      ? allEvents
      : allEvents.filter((event) => event.category === active);

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/evenements"
          kicker="Agenda"
          title="Les rendez-vous du continent."
          description="Concerts, festivals, conférences et cérémonies : les événements à ne pas manquer."
          image={allEvents[0]?.imageUrl}
        />

        <section className="mx-auto max-w-7xl px-6 py-14">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((category) => (
              <Link
                key={category}
                href={
                  category === "Tous"
                    ? "/evenements"
                    : `/evenements?categorie=${encodeURIComponent(category)}`
                }
                className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${
                  active === category
                    ? "border-[#E84818] bg-[#E84818]/15 text-white"
                    : "border-gray-800 text-gray-400 hover:border-[#F2A007] hover:text-white"
                }`}
              >
                {category}
              </Link>
            ))}
          </div>

          {events.length === 0 ? (
            <p className="mt-8 rounded-2xl border border-gray-800 bg-[#111112] p-6 text-sm text-gray-400">
              Aucun événement dans cette catégorie pour le moment.
            </p>
          ) : (
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {events.map((event, index) => (
                <Reveal key={event.id} delay={Math.min(index, 6) * 0.05}>
                  <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-gray-800 bg-[#111112]">
                    <div className="relative h-44 overflow-hidden">
                      <img
                        src={event.imageUrl}
                        alt={event.title}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                      <span className="absolute left-4 top-4 rounded-full bg-[#F2A007] px-3 py-1 text-xs font-bold uppercase tracking-wider text-black">
                        {event.category}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-xs uppercase tracking-widest text-gray-500">
                        {event.date} · {event.city}, {event.country}
                      </p>
                      <h2 className="mt-2 text-xl font-bold">{event.title}</h2>
                      <p className="mt-2 line-clamp-3 text-sm text-gray-400">
                        {stripHtml(event.description)}
                      </p>
                      <p className="mt-auto pt-4 text-xs text-gray-500">
                        Billetterie via l&apos;organisateur officiel.
                      </p>
                    </div>
                  </article>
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
