import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import Logo from "@/components/logo";
import InstallButton from "@/components/install-button";
import AdSlot from "@/components/ad-slot";
import { getLiveBanner, getSiteSettings } from "@/lib/settings";
import { SOCIAL_LINKS } from "@/lib/site-content";
import { SITE_URL } from "@/lib/site";

export const instant = false;

export const metadata: Metadata = {
  title: "Le QG — tous nos liens",
  description:
    "Tous les liens de VoixAfrica+ : réseaux sociaux, direct, actualités, Hall of Fame, Honors et Pashove.",
  alternates: { canonical: `${SITE_URL}/link` },
};

const ACTIONS = [
  { label: "Vérifier une information (IA)", href: "/verification" },
  { label: "Lire les actualités", href: "/rubriques/actualites" },
  { label: "Hall of Fame", href: "/hall-of-fame" },
  { label: "Voter aux Honors", href: "/honors" },
  { label: "Créer sa boutique Pashove", href: "/pashove" },
];

export default async function LinkPage() {
  await connection();
  const [live, settings] = await Promise.all([
    getLiveBanner(),
    getSiteSettings(),
  ]);
  const whatsapp = settings.socials.whatsapp;

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0B0B0C] text-white">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-[#E84818]/45 via-[#0B0B0C]/80 to-[#0B0B0C]" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(242,160,7,0.18),transparent_55%)]" />

      <main className="relative mx-auto max-w-xl px-6 pb-28 pt-16">
        {live.enabled && (
          <a
            href={live.url || "/rubriques/actualites"}
            target={live.url ? "_blank" : undefined}
            rel={live.url ? "noopener noreferrer" : undefined}
            className="mb-6 flex items-center justify-center gap-2 rounded-full bg-[#E84818] px-4 py-3 text-sm font-bold text-white"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
            EN DIRECT — Regarder maintenant
          </a>
        )}

        <div className="text-center">
          <Logo size={56} className="justify-center" />
          <p className="mt-6 text-sm text-gray-300">
            La voix qui vous informe, vous inspire et vous propulse.
          </p>
        </div>

        <div className="mt-8">
          <InstallButton />
        </div>

        <AdSlot placement="LINK" className="mt-4" />

        <div className="mt-4 grid gap-3">
          {ACTIONS.map((action) => (
            <Link
              key={action.href}
              href={action.href}
              className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 text-center text-sm font-bold backdrop-blur transition-colors hover:border-[#F2A007] hover:bg-white/10"
            >
              {action.label}
            </Link>
          ))}
        </div>

        <h2 className="mt-10 text-xs font-bold uppercase tracking-[0.3em] text-gray-500">
          Nos réseaux
        </h2>

        <div className="mt-4 grid grid-cols-2 gap-3">
          {SOCIAL_LINKS.map((social) => (
            <a
              key={social.key}
              href={settings.socials[social.key as keyof typeof settings.socials] ?? social.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative flex h-36 flex-col justify-end overflow-hidden rounded-2xl border border-white/10 p-4"
            >
              <img
                src={social.image}
                alt={social.label}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover opacity-45 transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/30 to-transparent" />
              <div className="relative">
                <p className="font-bold">{social.label}</p>
                <p className="text-xs text-gray-300">{social.handle}</p>
              </div>
            </a>
          ))}
        </div>

        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 py-4 text-sm font-bold text-black transition-transform hover:scale-[1.01]"
        >
          Rejoindre le canal WhatsApp
        </a>

        <p className="mt-10 text-center text-xs text-gray-600">
          © 2026 VoixAfrica+ — Tous droits réservés.
        </p>
      </main>

      <a
        href={whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="WhatsApp"
        className="fixed bottom-6 right-6 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-2xl text-black shadow-2xl transition-transform hover:scale-110"
      >
        ✆
      </a>
    </div>
  );
}
