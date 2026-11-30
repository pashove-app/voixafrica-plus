import type { Metadata } from "next";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import { SOCIAL_LINKS } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Interviews",
  description:
    "Les grands entretiens de VoixAfrica+ : celles et ceux qui font l'Afrique racontent.",
  alternates: { canonical: "/interviews" },
};

const INTERVIEWS = [
  {
    name: "Une réalisatrice entre deux tournages",
    role: "Cinéma",
    image: "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&q=80&w=1000",
  },
  {
    name: "Le producteur qui exporte l'afrobeats",
    role: "Musique",
    image: "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=1000",
  },
  {
    name: "L'entrepreneure qui forme les jeunes",
    role: "Business",
    image: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&q=80&w=1000",
  },
  {
    name: "Le sélectionneur raconte le vestiaire",
    role: "Sport",
    image: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=1000",
  },
  {
    name: "L'écrivaine et la mémoire du continent",
    role: "Littérature",
    image: "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=1000",
  },
  {
    name: "Le journaliste qui couvre le Sahel",
    role: "Médias",
    image: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1000",
  },
];

export default function InterviewsPage() {
  const youtube = SOCIAL_LINKS.find((social) => social.key === "youtube")!;

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/interviews"
          kicker="Interviews"
          title="Les voix qui comptent."
          description="Des entretiens longs, sans filtre, avec celles et ceux qui construisent le continent."
          image={INTERVIEWS[0].image}
        />

        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {INTERVIEWS.map((interview, index) => (
              <Reveal key={interview.name} delay={index * 0.05}>
                <a
                  href={`${youtube.url}/search?query=${encodeURIComponent(interview.name)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group block overflow-hidden rounded-2xl border border-gray-800 bg-[#111112] transition-colors hover:border-[#E84818]"
                >
                  <div className="h-52 overflow-hidden">
                    <img
                      src={interview.image}
                      alt={interview.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-bold uppercase tracking-widest text-[#F2A007]">
                      {interview.role}
                    </p>
                    <h2 className="mt-2 text-lg font-bold">{interview.name}</h2>
                    <span className="mt-3 inline-block text-sm text-gray-400 group-hover:text-white">
                      Voir l&apos;entretien →
                    </span>
                  </div>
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
