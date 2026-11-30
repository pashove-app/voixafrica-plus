import type { Metadata } from "next";
import { connection } from "next/server";
import Header from "@/components/header";
import Footer from "@/components/footer";
import PageHero from "@/components/page-hero";
import Reveal from "@/components/motion/reveal";
import ScrollProgress from "@/components/motion/scroll-progress";
import { getSiteSettings } from "@/lib/settings";
import { SITE_URL } from "@/lib/site";

export const instant = false;

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Contactez la rédaction, la publicité ou le studio VoixAfrica+.",
  alternates: { canonical: `${SITE_URL}/contact` },
};

const CHANNELS = [
  {
    title: "Rédaction",
    text: "Un sujet, une correction, un droit de réponse.",
    email: "redaction@voixafrica.plus",
  },
  {
    title: "Publicité & partenariats",
    text: "Campagnes, sponsoring, collaborations de marque.",
    email: "pub@voixafrica.plus",
  },
  {
    title: "Studio",
    text: "Production vidéo, podcast, contenus de marque.",
    email: "studio@voixafrica.plus",
  },
];

export default async function ContactPage() {
  await connection();
  const settings = await getSiteSettings();

  return (
    <div className="min-h-screen bg-[#0B0B0C] text-white">
      <ScrollProgress />
      <Header />

      <main>
        <PageHero imageKey="/contact"
          kicker="Contact"
          title="Parlons-nous."
          description="Une question, un partenariat, un sujet à proposer : choisissez le bon interlocuteur."
        />

        <section className="mx-auto max-w-6xl px-6 py-16">
          <div className="grid gap-5 md:grid-cols-3">
            {CHANNELS.map((channel, index) => (
              <Reveal key={channel.title} delay={index * 0.06}>
                <div className="flex h-full flex-col rounded-2xl border border-gray-800 bg-[#111112] p-6">
                  <h2 className="text-lg font-bold">{channel.title}</h2>
                  <p className="mt-2 flex-1 text-sm text-gray-400">
                    {channel.text}
                  </p>
                  <a
                    href={`mailto:${channel.email}`}
                    className="mt-4 text-sm font-bold text-[#F2A007] hover:underline"
                  >
                    {channel.email}
                  </a>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal className="mt-10 rounded-3xl border border-gray-800 bg-[#111112] p-8 md:p-10">
            <h2 className="text-xl font-extrabold">Nous joindre autrement</h2>
            <div className="mt-4 flex flex-wrap gap-3">
              <a
                href="mailto:contact@voixafrica.plus"
                className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
              >
                contact@voixafrica.plus
              </a>
              <a
                href={settings.socials.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-gray-700 px-6 py-3 text-sm font-medium text-gray-300 transition-colors hover:border-[#25D366] hover:text-white"
              >
                WhatsApp Business
              </a>
            </div>
            <p className="mt-4 text-sm text-gray-500">
              Bamako, Mali — réponse sous 48 h ouvrées.
            </p>
          </Reveal>
        </section>
      </main>

      <Footer />
    </div>
  );
}
