import type { Metadata } from "next";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Publicité",
  description:
    "Touchez une audience panafricaine engagée : formats publicitaires et media kit VoixAfrica+.",
  alternates: { canonical: `${SITE_URL}/publicite` },
};

const FORMATS = [
  {
    title: "Bannière display",
    text: "Visibilité sur la page d'accueil, les rubriques et les articles.",
  },
  {
    title: "Article sponsorisé",
    text: "Un contenu éditorial signé, clairement identifié comme sponsorisé.",
  },
  {
    title: "Vidéo de marque",
    text: "Un format TV ou Shorts produit par notre studio.",
  },
  {
    title: "Événement",
    text: "Présence de marque sur nos cérémonies et rendez-vous.",
  },
];

const AUDIENCE = [
  { value: "54", label: "pays couverts" },
  { value: "18-35", label: "cœur d'audience" },
  { value: "Mobile", label: "premier écran" },
];

export default function AdvertisingPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/publicite"
          kicker="Publicité & partenariats"
          title="Une audience qui vous ressemble."
          description="Jeunesse africaine, diaspora et décideurs : touchez une communauté engagée avec des formats respectueux de l'expérience de lecture."
          image="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=1800"
        >
          <a
            href="mailto:pub@voixafrica.plus"
            className="mt-8 inline-block rounded-full bg-[#E84818] px-8 py-4 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
          >
            Demander le media kit →
          </a>
        </PageHero>

        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="grid gap-4 md:grid-cols-3">
            {AUDIENCE.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-gray-800 bg-[#111112] p-6 text-center"
              >
                <p className="text-3xl font-extrabold text-[#F2A007]">
                  {item.value}
                </p>
                <p className="mt-1 text-xs uppercase tracking-widest text-gray-500">
                  {item.label}
                </p>
              </div>
            ))}
          </div>

          <h2 className="mt-16 text-xl font-extrabold uppercase tracking-wide">
            Nos formats
          </h2>
          <div className="mt-6 grid gap-5 md:grid-cols-2">
            {FORMATS.map((format, index) => (
              <Reveal key={format.title} delay={index * 0.05}>
                <div className="h-full rounded-2xl border border-gray-800 bg-[#111112] p-6">
                  <h3 className="text-lg font-bold">{format.title}</h3>
                  <p className="mt-2 text-sm text-gray-400">{format.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14 rounded-3xl border border-gray-800 bg-[#111112] p-8 md:p-12">
            <h2 className="text-2xl font-extrabold">Parlons de votre campagne</h2>
            <p className="mt-3 max-w-2xl text-gray-300">
              Nous construisons des dispositifs sur mesure : display, contenus,
              vidéo et événements. Recevez notre media kit et nos tarifs.
            </p>
            <a
              href="mailto:pub@voixafrica.plus"
              className="mt-6 inline-block rounded-full border border-[#F2A007] px-6 py-3 text-sm font-bold text-[#F2A007] transition-colors hover:bg-[#F2A007] hover:text-black"
            >
              pub@voixafrica.plus
            </a>
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
