import type { Metadata } from "next";
import { connection } from "next/server";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import HonorsForm from "@/components/forms/honors-form";
import VoteButton from "@/components/forms/vote-button";
import { getHonorsPhase } from "@/lib/settings";
import { getNominees } from "@/lib/honors";
import { HONORS_CATEGORIES } from "@/lib/site-content";
import { SITE_URL } from "@/lib/site";
import { getLocale } from "@/lib/locale.server";
import { getMessages } from "@/lib/i18n";

export const instant = false;

export const metadata: Metadata = {
  title: "VoixAfrica+ Honors",
  description:
    "Le public propose, la rédaction vérifie, le continent vote : les Honors de VoixAfrica+.",
  alternates: { canonical: `${SITE_URL}/honors` },
};

export default async function HonorsPage() {
  await connection();

  const [phase, nominees, locale] = await Promise.all([
    getHonorsPhase(),
    getNominees(),
    getLocale(),
  ]);
  const messages = getMessages(locale);

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/honors"
          kicker={messages.honors.kicker}
          title={messages.honors.title}
          description={messages.honors.description}
          image="https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=1800"
        >
          <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#F2A007]/40 bg-[#F2A007]/10 px-4 py-2 text-xs font-bold uppercase tracking-widest text-[#F2A007]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F2A007]" />
            {messages.honors.phases[phase]}
          </span>
        </PageHero>

        <section className="mx-auto max-w-7xl px-6 py-14">
          <div className="grid gap-4 md:grid-cols-3">
            {messages.honors.steps.map((step, index) => (
              <Reveal key={step.title} delay={index * 0.06}>
                <div className="h-full rounded-2xl border border-gray-800 bg-[#111112] p-6">
                  <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F2A007]">
                    0{index + 1}
                  </p>
                  <h2 className="mt-3 text-lg font-bold">{step.title}</h2>
                  <p className="mt-2 text-sm text-gray-400">{step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <h2 className="mt-16 text-xl font-extrabold uppercase tracking-wide">
            {messages.honors.categories}
          </h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {HONORS_CATEGORIES.map((category) => (
              <span
                key={category}
                className="rounded-full border border-gray-800 bg-[#111112] px-4 py-2 text-sm text-gray-300"
              >
                {category}
              </span>
            ))}
          </div>

          {phase !== "proposals" && nominees.length > 0 && (
            <section className="mt-16">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-extrabold uppercase tracking-wide">
                  {phase === "results"
                    ? messages.honors.results
                    : messages.honors.nominees}
                </h2>
                <p className="text-sm text-gray-500">
                  {nominees.reduce((sum, nominee) => sum + nominee.votes, 0)}{" "}
                  {messages.honors.votes}
                </p>
              </div>

              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {nominees.map((nominee, index) => (
                  <Reveal key={nominee.id} delay={Math.min(index, 6) * 0.04}>
                    <article className="flex h-full flex-col rounded-2xl border border-gray-800 bg-[#111112] p-5">
                      <p className="text-xs font-bold uppercase tracking-widest text-[#F2A007]">
                        {nominee.category}
                      </p>
                      <h3 className="mt-2 text-xl font-bold">
                        {nominee.nomineeName}
                      </h3>
                      <p className="text-xs text-gray-500">
                        {nominee.country ?? "Pays non précisé"}
                      </p>
                      <p className="mt-3 line-clamp-3 text-sm text-gray-400">
                        {nominee.justification}
                      </p>
                      <div className="mt-auto flex items-center justify-between gap-4 pt-5">
                        <p className="text-sm font-bold text-[#F2A007]">
                          {nominee.votes}{" "}
                          {nominee.votes > 1
                            ? messages.honors.voteMany
                            : messages.honors.voteOne}
                        </p>
                        {phase === "voting" && (
                          <VoteButton submissionId={nominee.id} />
                        )}
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            </section>
          )}

          <div
            id="proposer"
            className="mt-16 grid gap-10 lg:grid-cols-[1fr_340px]"
          >
            <Reveal>
              <div className="rounded-3xl border border-gray-800 bg-[#111112] p-6 md:p-8">
                <h2 className="text-2xl font-extrabold">
                  Proposer une personnalité
                </h2>
                <p className="mt-2 text-sm text-gray-400">
                  Les propositions sont ouvertes toute l&apos;année. La
                  rédaction sélectionne les nommés.
                </p>
                <div className="mt-6">
                  <HonorsForm />
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.1}>
              <aside className="space-y-4">
                <div className="rounded-2xl border border-gray-800 bg-[#111112] p-6">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-[#F2A007]">
                    Calendrier
                  </h3>
                  <ul className="mt-4 space-y-3 text-sm text-gray-400">
                    <li>· Propositions : toute l&apos;année</li>
                    <li>· Nominations : novembre</li>
                    <li>· Vote public : novembre — décembre</li>
                    <li>· Cérémonie : décembre</li>
                  </ul>
                </div>
                <div className="rounded-2xl border border-gray-800 bg-[#111112] p-6">
                  <h3 className="text-sm font-bold uppercase tracking-widest text-[#F2A007]">
                    Règlement
                  </h3>
                  <p className="mt-3 text-sm text-gray-400">
                    Toute proposition doit être vérifiable et respecter les
                    valeurs du média. Les décisions de la rédaction sont
                    souveraines.
                  </p>
                </div>
              </aside>
            </Reveal>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
