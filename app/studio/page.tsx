import type { Metadata } from "next";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import { SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "VoixAfrica+ Studio",
  description:
    "Production vidéo, podcast et contenus de marque par le studio VoixAfrica+.",
  alternates: { canonical: `${SITE_URL}/studio` },
};

const SERVICES = [
  {
    title: "Production vidéo",
    text: "Reportages, interviews, formats sociaux : de l'écriture au montage.",
  },
  {
    title: "Podcast",
    text: "Conception, enregistrement et distribution de votre podcast.",
  },
  {
    title: "Contenus de marque",
    text: "Campagnes éditoriales qui respectent l'audience et racontent votre marque.",
  },
  {
    title: "Formation",
    text: "Ateliers video mobile, écriture web et communication digitale.",
  },
];

export default function StudioPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/studio"
          kicker="VoixAfrica+ Studio"
          title="Racontez votre histoire avec nous."
          description="Nous mettons notre savoir-faire éditorial et notre regard sur le continent au service de votre marque, de votre organisation ou de votre projet."
          image="https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1800"
        >
          <a
            href="mailto:studio@voixafrica.plus"
            className="mt-8 inline-block rounded-full bg-[#E84818] px-8 py-4 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
          >
            Discuter d&apos;un projet →
          </a>
        </PageHero>

        <section className="mx-auto max-w-7xl px-6 py-16">
          <div className="grid gap-5 md:grid-cols-2">
            {SERVICES.map((service, index) => (
              <Reveal key={service.title} delay={index * 0.06}>
                <div className="h-full rounded-2xl border border-gray-800 bg-[#111112] p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F2A007]">
                    0{index + 1}
                  </p>
                  <h2 className="mt-3 text-xl font-bold">{service.title}</h2>
                  <p className="mt-2 text-sm text-gray-400">{service.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-14 rounded-3xl border border-gray-800 bg-[#111112] p-8 md:p-12">
            <h2 className="text-2xl font-extrabold">
              Un projet, une idée, une campagne ?
            </h2>
            <p className="mt-3 max-w-2xl text-gray-300">
              Écrivez-nous avec votre brief. Nous revenons vers vous avec une
              proposition adaptée à votre budget et à vos objectifs.
            </p>
            <a
              href="mailto:studio@voixafrica.plus"
              className="mt-6 inline-block rounded-full border border-[#F2A007] px-6 py-3 text-sm font-bold text-[#F2A007] transition-colors hover:bg-[#F2A007] hover:text-black"
            >
              studio@voixafrica.plus
            </a>
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
