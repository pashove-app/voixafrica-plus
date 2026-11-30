import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import TiltCard from "@/components/motion/tilt-card";
import { FORMATS } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Formats",
  description:
    "TV, Shorts, Interviews, Dossiers : les quatre formats vidéo de VoixAfrica+.",
  alternates: { canonical: "/formats" },
};

export default function FormatsPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/formats"
          kicker="Hub vidéo"
          title="Voir. Comprendre. Ressentir."
          description="Quatre formats pour raconter le continent : le grand plateau, le vertical, l'entretien et l'enquête."
          image={FORMATS[0].image}
        />

        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="grid gap-6 md:grid-cols-2">
            {FORMATS.map((format, index) => (
              <Reveal key={format.slug} delay={index * 0.06}>
                <TiltCard>
                  <Link
                    href={format.href}
                    className="group relative flex h-72 flex-col justify-end overflow-hidden rounded-3xl border border-gray-800 p-8"
                  >
                    <img
                      src={format.image}
                      alt={format.title}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover opacity-45 transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/40 to-transparent" />
                    <div className="relative">
                      <span className="text-xs font-bold tracking-[0.3em] text-[#F2A007]">
                        {format.number}
                      </span>
                      <h2 className="mt-2 text-3xl font-extrabold">
                        {format.title}
                      </h2>
                      <p className="mt-2 max-w-md text-sm text-gray-300">
                        {format.description}
                      </p>
                      <span className="mt-4 inline-block text-sm font-bold text-[#E84818]">
                        Explorer →
                      </span>
                    </div>
                  </Link>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
