import type { Metadata } from "next";
import Link from "next/link";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import Header from "@/components/header";
import Footer from "@/components/footer";
import Logo from "@/components/logo";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";

export const metadata: Metadata = {
  title: "À propos",
  description:
    "VoixAfrica+ : la voix qui vous informe, vous inspire et vous propulse. Notre mission, notre identité et nos formats.",
  alternates: { canonical: `${SITE_URL}/a-propos` },
  openGraph: {
    title: "À propos — VoixAfrica+",
    description:
      "Notre mission, notre identité et nos formats : le média panafricain qui vous propulse.",
    url: `${SITE_URL}/a-propos`,
    siteName: SITE_NAME,
    locale: "fr_FR",
    images: [{ url: "/brand/og-default.jpg", width: 1200, height: 630 }],
  },
};

const PILLARS = [
  {
    title: "Racine africaine",
    text: "Un ancrage continental, des récits racontés par celles et ceux qui les vivent, loin des clichés.",
  },
  {
    title: "La voix, le rythme",
    text: "L'information comme une onde : vivante, incarnée, au plus près du terrain et des cultures.",
  },
  {
    title: "Élan, plus",
    text: "Le « + » de VoixAfrica+, c'est ce supplément d'enquête, de contexte et de solutions.",
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <section className="relative overflow-hidden border-b border-gray-800">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(232,72,24,0.25),transparent_60%)]" />
          <div className="relative mx-auto max-w-5xl px-6 py-24">
            <Reveal>
              <Logo size={44} />
              <h1 className="mt-10 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight md:text-6xl">
                La voix qui vous informe, vous inspire et vous propulse.
              </h1>
              <p className="mt-6 max-w-2xl text-lg text-gray-300">
                VoixAfrica+ est un média panafricain indépendant : actualités,
                culture, musique, sport, entrepreneuriat et portraits. Nous
                racontons le continent tel qu&apos;il se construit, avec rigueur
                et exigence.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="mx-auto max-w-5xl px-6 py-20">
          <div className="grid gap-6 md:grid-cols-3">
            {PILLARS.map((pillar, index) => (
              <Reveal key={pillar.title} delay={index * 0.08}>
                <article className="h-full rounded-2xl border border-gray-800 bg-[#111112] p-6">
                  <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#F2A007]">
                    0{index + 1}
                  </span>
                  <h2 className="mt-3 text-xl font-bold">{pillar.title}</h2>
                  <p className="mt-3 text-sm leading-relaxed text-gray-400">
                    {pillar.text}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-16 rounded-3xl border border-gray-800 bg-[#111112] p-8 md:p-12">
            <h2 className="text-2xl font-extrabold">Notre promesse</h2>
            <p className="mt-4 max-w-2xl text-gray-300">
              Une information vérifiée, sourcée et utile. Chaque article publié
              sur VoixAfrica+ est relu par la rédaction, et chaque chiffre clé
              renvoie à une source officielle.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/rubriques/actualites"
                className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
              >
                Lire les actualités
              </Link>
              <a
                href="mailto:contact@voixafrica.plus"
                className="rounded-full border border-gray-700 px-6 py-3 text-sm font-medium text-gray-300 transition-colors hover:border-[#F2A007] hover:text-white"
              >
                Nous écrire
              </a>
            </div>
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
