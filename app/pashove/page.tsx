import type { Metadata } from "next";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pashove — lancez votre boutique",
  description:
    "Créez votre boutique en ligne, vendez via WhatsApp et développez votre activité avec notre partenaire Pashove.",
  alternates: { canonical: `${SITE_URL}/pashove` },
};

const BENEFITS = [
  {
    title: "Boutique en ligne prête",
    text: "Un catalogue, des pages produits et un lien à partager en quelques minutes.",
  },
  {
    title: "Commandes WhatsApp",
    text: "Vos clients commandent directement, vous gérez depuis votre téléphone.",
  },
  {
    title: "Paiement et livraison",
    text: "Encaissez et organisez vos livraisons sans complexité technique.",
  },
];

const PASHOVE_URL = "https://pashove.com?utm_source=voixafrica&utm_medium=banner&utm_campaign=home";

export default function PashovePage() {
  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/pashove"
          kicker="Partenaire"
          title="Lancez votre boutique en ligne."
          description="Avec Pashove, transformez votre audience en activité : vendez vos produits et services, gérez vos commandes WhatsApp et développez votre marque."
          image="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=1800"
        >
          <a
            href={PASHOVE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-8 inline-block rounded-full bg-[#E84818] px-8 py-4 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
          >
            Créer ma boutique →
          </a>
        </PageHero>

        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="grid gap-5 md:grid-cols-3">
            {BENEFITS.map((benefit, index) => (
              <Reveal key={benefit.title} delay={index * 0.06}>
                <div className="h-full rounded-2xl border border-gray-800 bg-[#111112] p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F2A007]">
                    0{index + 1}
                  </p>
                  <h2 className="mt-3 text-lg font-bold">{benefit.title}</h2>
                  <p className="mt-2 text-sm text-gray-400">{benefit.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14 rounded-3xl border border-gray-800 bg-[#111112] p-8 md:p-12">
            <h2 className="text-2xl font-extrabold">
              Vous vendez déjà sur les réseaux ?
            </h2>
            <p className="mt-3 max-w-2xl text-gray-300">
              Passez au niveau supérieur : une boutique professionnelle, un
              catalogue à jour et des commandes centralisées. Notre équipe vous
              accompagne dans la mise en place.
            </p>
            <a
              href={PASHOVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-block rounded-full border border-[#F2A007] px-6 py-3 text-sm font-bold text-[#F2A007] transition-colors hover:bg-[#F2A007] hover:text-black"
            >
              Découvrir Pashove
            </a>
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
