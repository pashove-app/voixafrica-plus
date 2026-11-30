import type { Metadata } from "next";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import { SHORTS, SOCIAL_LINKS } from "@/lib/site-content";

export const metadata: Metadata = {
  title: "Shorts",
  description:
    "Le format vertical de VoixAfrica+ : l'essentiel en moins d'une minute.",
  alternates: { canonical: "/shorts" },
};

export default function ShortsPage() {
  const tiktok = SOCIAL_LINKS.find((social) => social.key === "tiktok")!;

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/shorts"
          kicker="Shorts"
          title="L'essentiel, en vertical."
          description="Un geste, un chiffre, une histoire : le continent en moins d'une minute."
          image={SHORTS[1].image}
        />

        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
            {SHORTS.map((short, index) => (
              <Reveal key={short.title} delay={index * 0.04}>
                <a
                  href={`${tiktok.url}?q=${encodeURIComponent(short.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative block aspect-[9/16] overflow-hidden rounded-2xl border border-gray-800"
                >
                  <img
                    src={short.image}
                    alt={short.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-transparent to-transparent" />
                  <p className="absolute inset-x-3 bottom-3 text-sm font-bold leading-snug">
                    {short.title}
                  </p>
                </a>
              </Reveal>
            ))}
          </div>

          <p className="mt-10 text-center text-sm text-gray-500">
            Retrouvez tous les Shorts sur TikTok{" "}
            <a
              href={tiktok.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#F2A007] hover:underline"
            >
              {tiktok.handle}
            </a>
            .
          </p>
        </section>
      </main>

      <Footer />
    </div>
  );
}
