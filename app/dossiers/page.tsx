import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";

export const metadata: Metadata = {
  title: "Dossiers",
  description:
    "Les enquêtes de fond et les grands récits de VoixAfrica+ sur le continent.",
  alternates: { canonical: "/dossiers" },
};

const DOSSIERS = [
  {
    title: "Jeunesse africaine : la génération qui entreprend",
    summary:
      "Portraits, chiffres et solutions d'une jeunesse qui transforme les villes et les campagnes.",
    image:
      "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&q=80&w=1200",
    href: "/rubriques/actualites",
  },
  {
    title: "Cultures urbaines : le nouveau visage des villes",
    summary:
      "Musique, mode, design : comment les scènes créatives réinventent l'espace public.",
    image:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=1200",
    href: "/rubriques/culture",
  },
  {
    title: "Sport et économie : le match des revenus",
    summary:
      "Droits TV, sponsoring, formation : l'argent du sport africain, décrypté.",
    image:
      "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=1200",
    href: "/rubriques/sport",
  },
  {
    title: "Climat : les solutions venues du terrain",
    summary:
      "Agriculture régénérative, énergies locales, villes résilientes : ceux qui agissent déjà.",
    image:
      "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=1200",
    href: "/rubriques/societe",
  },
];

export default function DossiersPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/dossiers"
          kicker="Dossiers"
          title="Prendre le temps de comprendre."
          description="Des enquêtes longues, documentées et sourcées sur les grands enjeux du continent."
          image={DOSSIERS[0].image}
        />

        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="space-y-6">
            {DOSSIERS.map((dossier, index) => (
              <Reveal key={dossier.title} delay={index * 0.05}>
                <Link
                  href={dossier.href}
                  className="group grid overflow-hidden rounded-3xl border border-gray-800 bg-[#111112] transition-colors hover:border-[#E84818] md:grid-cols-[320px_1fr]"
                >
                  <div className="h-52 overflow-hidden md:h-full">
                    <img
                      src={dossier.image}
                      alt={dossier.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-6 md:p-8">
                    <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F2A007]">
                      Dossier {String(index + 1).padStart(2, "0")}
                    </p>
                    <h2 className="mt-3 text-2xl font-extrabold md:text-3xl">
                      {dossier.title}
                    </h2>
                    <p className="mt-3 text-gray-400">{dossier.summary}</p>
                    <span className="mt-5 inline-block text-sm font-bold text-[#E84818]">
                      Lire le dossier →
                    </span>
                  </div>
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
