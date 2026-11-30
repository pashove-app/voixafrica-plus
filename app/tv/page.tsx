import type { Metadata } from "next";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import { SOCIAL_LINKS, TV_EPISODES } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "VoixAfrica+ TV",
  description:
    "Le rendez-vous vidéo de VoixAfrica+ : plateaux, portraits, décryptages et reportages.",
  alternates: { canonical: "/tv" },
};

const youtube = SOCIAL_LINKS.find((social) => social.key === "youtube")!;

export default function TvPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/tv"
          kicker="VoixAfrica+ TV"
          title="Le plateau qui donne le rythme."
          description="Chaque semaine, nos invités racontent l'Afrique qui avance : économie, culture, sport et société."
          image={youtube.image}
        />

        <section className="mx-auto max-w-7xl px-6 py-16">
          <Reveal>
            <a
              href={youtube.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block overflow-hidden rounded-3xl border border-gray-800"
            >
              <img
                src={youtube.image}
                alt="VoixAfrica+ TV"
                className="h-[380px] w-full object-cover opacity-60 transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-t from-[#0B0B0C] via-transparent to-transparent">
                <span className="flex h-20 w-20 items-center justify-center rounded-full bg-[#E84818] text-2xl text-white shadow-2xl transition-transform group-hover:scale-110">
                  ▶
                </span>
                <p className="mt-6 text-sm font-bold uppercase tracking-[0.3em] text-white">
                  Regarder la chaîne
                </p>
              </div>
            </a>
          </Reveal>

          <h2 className="mt-16 text-2xl font-extrabold uppercase tracking-wide">
            Épisodes
          </h2>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            {TV_EPISODES.map((episode, index) => (
              <Reveal key={episode.title} delay={index * 0.04}>
                <a
                  href={`${youtube.url}/search?query=${encodeURIComponent(episode.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between gap-4 rounded-2xl border border-gray-800 bg-[#111112] p-5 transition-colors hover:border-[#E84818]"
                >
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-[#F2A007]">
                      {episode.type}
                    </p>
                    <p className="mt-1 font-medium text-white">{episode.title}</p>
                  </div>
                  <span className="shrink-0 text-sm text-gray-500">
                    {episode.duration}
                  </span>
                </a>
              </Reveal>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
