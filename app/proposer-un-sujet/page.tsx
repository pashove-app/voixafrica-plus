import type { Metadata } from "next";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import ProposalForm from "@/components/forms/proposal-form";

export const metadata: Metadata = {
  title: "Proposer un sujet",
  description:
    "Une info, un témoignage, une histoire à raconter ? Proposez un sujet à la rédaction de VoixAfrica+.",
  alternates: { canonical: "/proposer-un-sujet" },
};

export default function ProposeSubjectPage() {
  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/proposer-un-sujet"
          kicker="La rédaction vous écoute"
          title="Proposer un sujet."
          description="Une actualité locale, un parcours inspirant, une injustice à documenter : dites-nous ce que nous devrions couvrir."
        />

        <section className="mx-auto grid max-w-6xl gap-10 px-6 py-16 md:grid-cols-[1fr_320px]">
          <Reveal>
            <div className="rounded-3xl border border-gray-800 bg-[#111112] p-6 md:p-8">
              <ProposalForm />
            </div>
          </Reveal>

          <Reveal delay={0.1}>
            <aside className="space-y-6">
              <div className="rounded-2xl border border-gray-800 bg-[#111112] p-6">
                <h2 className="text-sm font-bold uppercase tracking-widest text-[#F2A007]">
                  Comment ça marche
                </h2>
                <ol className="mt-4 space-y-3 text-sm text-gray-400">
                  <li>1. Vous décrivez le sujet en quelques lignes.</li>
                  <li>2. La rédaction vérifie les informations.</li>
                  <li>3. Nous revenons vers vous si le sujet est retenu.</li>
                </ol>
              </div>
              <div className="rounded-2xl border border-gray-800 bg-[#111112] p-6">
                <h2 className="text-sm font-bold uppercase tracking-widest text-[#F2A007]">
                  À privilégier
                </h2>
                <ul className="mt-4 space-y-2 text-sm text-gray-400">
                  <li>· Des faits vérifiables et datés.</li>
                  <li>· Un lien source quand il existe.</li>
                  <li>· Un angle local ou inédit.</li>
                </ul>
              </div>
            </aside>
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
