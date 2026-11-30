import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageHero from "@/components/page-hero";
import FactCheckChat from "@/components/factcheck-chat";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import { getSiteSettings } from "@/lib/settings";
import { SITE_URL } from "@/lib/site";
import { LOCAL_LANGUAGES_ENABLED } from "@/lib/features";

export const instant = false;

export const metadata: Metadata = {
  title: "Vérification des faits par IA",
  description: LOCAL_LANGUAGES_ENABLED
    ? "Un doute sur une information ? L'assistant Vérif de VoixAfrica+ recherche les sources officielles et vous répond en français, anglais, bambara ou wolof."
    : "Un doute sur une information ? L'assistant Vérif de VoixAfrica+ recherche les sources officielles et vous répond en français et en anglais.",
  alternates: { canonical: `${SITE_URL}/verification` },
};

const METHOD = [
  {
    title: "Recherche ouverte",
    text: "L'assistant consulte le web public et priorise les institutions, gouvernements et médias de référence.",
  },
  {
    title: "Croisement",
    text: "Deux sources indépendantes au minimum quand c'est possible, avec les liens exacts pour vérifier vous-même.",
  },
  {
    title: "Verdict clair",
    text: "Confirmé, faux, partiellement vrai ou non vérifiable : la réponse distingue ce qui est prouvé de ce qui reste incertain.",
  },
];

export default async function VerificationPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  await connection();
  const [{ q }, settings] = await Promise.all([
    searchParams,
    getSiteSettings(),
  ]);
  const whatsapp = settings.aiWhatsapp || settings.socials.whatsapp;

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/verification"
          kicker="VoixAfrica+ Vérif"
          title="Une information douteuse ? Vérifions-la ensemble."
          description={
            LOCAL_LANGUAGES_ENABLED
              ? "Posez votre question en français, anglais, bambara ou wolof. L'assistant cherche les sources officielles, croise les informations et vous rend les liens."
              : "Posez votre question en français ou en anglais. L'assistant cherche les sources officielles, croise les informations et vous rend les liens. Le bambara et le wolof reviendront après validation par des locuteurs natifs."
          }
          image="https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=1800"
        >
          <div className="mt-6 flex flex-wrap gap-2 text-xs font-bold uppercase tracking-widest text-gray-400">
            <span className="rounded-full border border-gray-700 px-3 py-1.5">
              Sources citées
            </span>
            <span className="rounded-full border border-gray-700 px-3 py-1.5">
              {LOCAL_LANGUAGES_ENABLED
                ? "FR · EN · Bambara · Wolof"
                : "FR · EN"}
            </span>
            {LOCAL_LANGUAGES_ENABLED && (
              <span className="rounded-full border border-gray-700 px-3 py-1.5">
                Voix
              </span>
            )}
          </div>
        </PageHero>

        <section className="mx-auto max-w-4xl px-6 py-14">
          {!LOCAL_LANGUAGES_ENABLED && (
            <div className="mb-6 rounded-2xl border border-[#F2A007]/30 bg-[#F2A007]/10 px-4 py-3 text-sm text-[#F2C15A]">
              Le bambara et le wolof sont temporairement retirés pour garantir
              une information fiable. L&apos;assistant fonctionne en français et
              en anglais ; les voix locales seront réactivées après validation
              par des locuteurs natifs.
            </div>
          )}
          <FactCheckChat initialQuestion={q ?? ""} />

          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {METHOD.map((item, index) => (
              <Reveal key={item.title} delay={index * 0.05}>
                <div className="h-full rounded-2xl border border-gray-800 bg-[#111112] p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#F2A007]">
                    0{index + 1}
                  </p>
                  <h2 className="mt-2 text-lg font-bold">{item.title}</h2>
                  <p className="mt-2 text-sm text-gray-400">{item.text}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-10 rounded-3xl border border-[#25D366]/30 bg-[#25D366]/5 p-6 md:p-8">
            <h2 className="text-xl font-extrabold">
              Vérifier depuis WhatsApp
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              Envoyez votre question au canal WhatsApp de la rédaction : le même
              assistant répond, avec les sources. Le service vocal WhatsApp
              arrive prochainement.
            </p>
            <a
              href={whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-6 py-3 text-sm font-bold text-black transition-transform hover:scale-[1.02]"
            >
              Ouvrir WhatsApp →
            </a>
          </div>

          <div className="mt-10 rounded-2xl border border-gray-800 bg-[#111112] p-6">
            <h2 className="text-sm font-bold uppercase tracking-[0.25em] text-gray-500">
              À savoir
            </h2>
            <ul className="mt-4 space-y-2 text-sm text-gray-400">
              <li>
                · L&apos;assistant est un outil d&apos;aide : il cite ses
                sources, mais une décision officielle se vérifie toujours auprès
                de l&apos;institution concernée.
              </li>
              <li>
                · Les réponses sont générées automatiquement et peuvent contenir
                des erreurs. Signalez-les à la rédaction.
              </li>
              <li>
                · La dictée vocale est disponible en français et en anglais.
                {LOCAL_LANGUAGES_ENABLED
                  ? " Pour le bambara et le wolof, écrivez la question : la réponse et la voix locales restent disponibles, avec la version française de référence."
                  : " Le bambara et le wolof sont désactivés pour le moment, le temps de valider les traductions et les voix avec des locuteurs natifs."}
              </li>
            </ul>
            <p className="mt-4 text-sm text-gray-400">
              Une correction ou une source à nous signaler ?{" "}
              <Link href="/contact" className="font-bold text-[#F2A007] hover:underline">
                Contactez la rédaction
              </Link>
              .
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
