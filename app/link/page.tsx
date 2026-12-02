import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import {
  ArrowLeft,
  ArrowUpRight,
  Download,
  Newspaper,
  Share,
  Sparkles,
  Store,
  Trophy,
} from "lucide-react";
import InstallButton from "@/components/install-button";
import InstallGuideButton from "@/components/install-guide-button";
import InstallOnly from "@/components/install-only";
import SocialIcon, { type SocialKey } from "@/components/social-icon";
import AdSlot from "@/components/ad-slot";
import FooterSocials from "@/components/footer-socials";
import Reveal from "@/components/motion/reveal";
import { getLiveBanner, getSiteSettings } from "@/lib/settings";
import { getLinkContent } from "@/lib/link-content";
import { gradientByKey } from "@/lib/gradients";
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
  {
    label: "Vérifier une information",
    detail: "L'assistant Vérif et ses sources",
    href: "/verification",
    icon: Sparkles,
    tone: "from-[#0E4C7A] to-[#062A44]",
  },
  {
    label: "Lire les actualités",
    detail: "Le meilleur de la rédaction",
    href: "/rubriques/actualites",
    icon: Newspaper,
    tone: "from-[#E84818] to-[#7A1F09]",
  },
  {
    label: "Hall of Fame",
    detail: "Les records qui marquent l'histoire",
    href: "/hall-of-fame",
    icon: Trophy,
    tone: "from-[#F2A007] to-[#7A4E00]",
  },
  {
    label: "Voter aux Honors",
    detail: "Le continent choisit ses voix",
    href: "/honors",
    icon: Sparkles,
    tone: "from-[#0E7A5F] to-[#073B2E]",
  },
  {
    label: "Créer sa boutique Pashove",
    detail: "Vendez en ligne avec WhatsApp",
    href: "/pashove",
    icon: Store,
    tone: "from-[#5B21B6] to-[#2E1065]",
  },
];

export default async function LinkPage() {
  await connection();
  const [live, settings, content] = await Promise.all([
    getLiveBanner(),
    getSiteSettings(),
    getLinkContent(),
  ]);
  const whatsapp = settings.socials.whatsapp;
  const gradient = gradientByKey(content.background);

  return (
    <div className="relative min-h-screen bg-[#0B0B0C] text-white">
      {/* Couverture */}
      <header className="relative h-[300px] overflow-hidden md:h-[360px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={content.coverImage}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          className={`absolute inset-0 bg-gradient-to-br ${gradient.background} opacity-90`}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/20 to-transparent" />
        <div className="relative mx-auto flex h-full max-w-xl items-start justify-between px-6 pt-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-black/20 px-3 py-2 text-xs font-bold backdrop-blur transition-colors hover:bg-black/40"
          >
            <ArrowLeft size={14} />
            voixafrica.plus
          </Link>
          <span className="rounded-full border border-white/20 bg-black/20 px-3 py-2 text-[10px] font-extrabold uppercase tracking-[0.2em] backdrop-blur">
            Le QG
          </span>
        </div>
      </header>

      <main className="relative mx-auto max-w-xl px-6 pb-24">
        <div className="relative -mt-14 text-center">
          <div className="mx-auto h-28 w-28 overflow-hidden rounded-full border-4 border-[#0B0B0C] bg-[#111112] shadow-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={content.avatarImage}
              alt="VoixAfrica+"
              className="h-full w-full object-contain p-2"
            />
          </div>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight">
            VoixAfrica+
          </h1>
          <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-gray-300">
            {content.tagline}
          </p>

          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {SOCIAL_LINKS.map((social) => {
              const key = social.key as SocialKey;
              return (
                <a
                  key={social.key}
                  href={
                    settings.socials[
                      social.key as keyof typeof settings.socials
                    ] ?? social.url
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-gray-300 transition-all hover:-translate-y-0.5 hover:border-[#F2A007] hover:text-white"
                >
                  <SocialIcon network={key} size={17} />
                </a>
              );
            })}
          </div>

          {live.enabled && (
            <a
              href={live.url || "/rubriques/actualites"}
              target={live.url ? "_blank" : undefined}
              rel={live.url ? "noopener noreferrer" : undefined}
              className="mt-6 flex items-center justify-center gap-2 rounded-full bg-[#E84818] px-4 py-3 text-sm font-bold text-white shadow-xl transition-transform hover:scale-[1.01]"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
              EN DIRECT — Regarder maintenant
            </a>
          )}
        </div>

        <InstallOnly>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <InstallButton />
            <InstallGuideButton
              label="Guide d'installation animé"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/15 bg-white/5 px-5 py-4 text-sm font-bold text-white backdrop-blur transition-colors hover:bg-white/10"
            />
          </div>
        </InstallOnly>

        <AdSlot placement="LINK" className="mt-4" />

        {/* Installer l'application */}
        <InstallOnly>
        <Reveal className="mt-8">
          <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#E84818]/20 via-[#111112] to-[#0B0B0C] p-6">
            <div className="grid items-center gap-6 sm:grid-cols-[1fr_140px]">
              <div>
                <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.25em] text-[#F2A007]">
                  <Download size={13} />
                  Application
                </p>
                <h2 className="mt-2 text-2xl font-extrabold tracking-tight">
                  VoixAfrica+ dans votre poche.
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-gray-400">
                  Ajoutez le site à votre écran d&apos;accueil : ouverture plein
                  écran, accès direct et lecture hors ligne des derniers articles.
                </p>
                <div className="mt-4">
                  <InstallGuideButton label="Voir comment installer" />
                </div>
              </div>

              <div className="relative mx-auto h-[210px] w-[116px] rounded-[1.8rem] border-[5px] border-[#2A2A2E] bg-[#0B0B0C] p-1 shadow-2xl">
                <div className="absolute left-1/2 top-1.5 h-2.5 w-10 -translate-x-1/2 rounded-full bg-[#1A1A1E]" />
                <div className="flex h-full flex-col items-center justify-center gap-2 rounded-[1.3rem] bg-gradient-to-b from-[#1A1A1E] to-[#0B0B0C]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/icon.png" alt="" className="h-12 w-12 rounded-xl" />
                  <p className="text-[8px] font-bold text-white">VoixAfrica+</p>
                  <span className="relative mt-2 flex h-9 w-9 items-center justify-center rounded-full bg-[#0A84FF]/20 text-[#5AC8FA]">
                    <span className="absolute inset-0 animate-ping rounded-full bg-[#0A84FF]/20" />
                    <Share size={16} className="relative" />
                  </span>
                  <p className="text-[6px] uppercase tracking-widest text-gray-500">
                    Partager
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
        </InstallOnly>

        {/* Actions */}
        <h2 className="mt-10 text-xs font-bold uppercase tracking-[0.3em] text-gray-500">
          À découvrir
        </h2>
        <div className="mt-4 grid gap-3">
          {ACTIONS.map((action, index) => {
            const Icon = action.icon;
            return (
              <Reveal key={action.href} delay={index * 0.04}>
                <Link
                  href={action.href}
                  className={`group relative flex items-center gap-4 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-r ${action.tone} p-4 transition-transform hover:scale-[1.01]`}
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black/25 text-white">
                    <Icon size={20} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-bold text-white">
                      {action.label}
                    </span>
                    <span className="mt-0.5 block text-xs text-white/65">
                      {action.detail}
                    </span>
                  </span>
                  <ArrowUpRight
                    size={18}
                    className="text-white/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  />
                </Link>
              </Reveal>
            );
          })}
        </div>

        {/* Réseaux */}
        <h2 className="mt-10 text-xs font-bold uppercase tracking-[0.3em] text-gray-500">
          Nos réseaux
        </h2>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {SOCIAL_LINKS.map((social, index) => {
            const key = social.key as SocialKey;
            return (
              <Reveal key={social.key} delay={index * 0.04}>
                <a
                  href={
                    settings.socials[
                      social.key as keyof typeof settings.socials
                    ] ?? social.url
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative flex h-40 flex-col justify-end overflow-hidden rounded-2xl border border-white/10 p-4"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={content.socialImages[social.key as keyof typeof content.socialImages]}
                    alt={social.label}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover opacity-55 transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0C] via-[#0B0B0C]/25 to-transparent" />
                  <div className="relative flex items-end justify-between gap-2">
                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-bold">
                        <SocialIcon network={key} size={14} />
                        {social.label}
                      </p>
                      <p className="text-[11px] text-gray-300">{social.handle}</p>
                    </div>
                    <ArrowUpRight
                      size={15}
                      className="text-white/60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </div>
                </a>
              </Reveal>
            );
          })}
        </div>

        <a
          href={whatsapp}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-5 py-4 text-sm font-bold text-black transition-transform hover:scale-[1.01]"
        >
          Rejoindre le canal WhatsApp
        </a>

        <div className="mt-10 flex flex-col items-center gap-4 border-t border-white/10 pt-6">
          <FooterSocials />
          <p className="text-center text-xs text-gray-600">
            © 2026 VoixAfrica+ — Tous droits réservés.
          </p>
        </div>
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
