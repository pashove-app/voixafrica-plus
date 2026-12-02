"use client";

import {
  Check,
  ChevronLeft,
  ChevronRight,
  Download,
  MoreVertical,
  PlusSquare,
  Share,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

type Platform = "ios" | "android" | "desktop";

const subscribeNoop = () => () => {};

function detectPlatform(): Platform {
  if (typeof navigator === "undefined") return "desktop";
  const ua = navigator.userAgent;
  const isIPad =
    navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  if (/iPhone|iPad|iPod/i.test(ua) || isIPad) return "ios";
  if (/Android/i.test(ua)) return "android";
  return "desktop";
}

function isSafariIOS(): boolean {
  if (typeof navigator === "undefined") return true;
  return (
    /Safari/i.test(navigator.userAgent) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS/i.test(navigator.userAgent)
  );
}

const STEPS: Record<
  Platform,
  { title: string; text: string; icon: typeof Share }[]
> = {
  ios: [
    {
      title: "Ouvrez le menu Partage",
      text: "Dans Safari, touchez l'icône Partage en bas de l'écran (le carré avec une flèche vers le haut).",
      icon: Share,
    },
    {
      title: "Ajoutez à l'écran d'accueil",
      text: "Faites défiler le menu et touchez « Sur l'écran d'accueil ».",
      icon: PlusSquare,
    },
    {
      title: "Confirmez",
      text: "Touchez « Ajouter » en haut à droite. L'icône VoixAfrica+ apparaît sur votre écran d'accueil.",
      icon: Check,
    },
  ],
  android: [
    {
      title: "Ouvrez le menu Chrome",
      text: "Touchez les trois petits points en haut à droite du navigateur.",
      icon: MoreVertical,
    },
    {
      title: "Installez l'application",
      text: "Choisissez « Installer l'application » ou « Ajouter à l'écran d'accueil ».",
      icon: Download,
    },
    {
      title: "Confirmez",
      text: "Validez avec « Installer ». VoixAfrica+ s'ouvrira comme une application.",
      icon: Check,
    },
  ],
  desktop: [
    {
      title: "Ouvrez le menu du navigateur",
      text: "Dans Chrome ou Edge, cliquez sur l'icône d'installation à droite de la barre d'adresse.",
      icon: Download,
    },
    {
      title: "Installez VoixAfrica+",
      text: "Cliquez sur « Installer » dans la fenêtre qui s'ouvre.",
      icon: PlusSquare,
    },
    {
      title: "C'est prêt",
      text: "L'application s'ouvre dans sa propre fenêtre, accessible depuis votre bureau.",
      icon: Check,
    },
  ],
};

function PhoneMockup({
  platform,
  step,
}: {
  platform: Platform;
  step: number;
}) {
  return (
    <div className="relative mx-auto h-[340px] w-[184px] rounded-[2.2rem] border-[5px] border-[#2A2A2E] bg-[#0B0B0C] p-1.5 shadow-[0_30px_80px_rgba(0,0,0,0.55)]">
      <div className="absolute left-1/2 top-2 z-20 h-4 w-20 -translate-x-1/2 rounded-full bg-[#1A1A1E]" />
      <div className="relative h-full overflow-hidden rounded-[1.7rem] bg-gradient-to-b from-[#1A1A1E] to-[#0B0B0C]">
        <div className="flex items-center justify-between px-3 pt-5 text-[8px] text-gray-400">
          <span>9:41</span>
          <span>●●●</span>
        </div>

        <div className="px-3 pt-3">
          <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.png" alt="" className="h-7 w-7 rounded-lg" />
            <div>
              <p className="text-[8px] font-bold text-white">VoixAfrica+</p>
              <p className="text-[6px] text-gray-400">voixafrica.plus</p>
            </div>
          </div>
          <div className="mt-2 h-16 rounded-lg bg-gradient-to-br from-[#E84818]/50 to-[#F2A007]/20" />
          <div className="mt-2 space-y-1.5">
            <div className="h-2 w-4/5 rounded bg-white/15" />
            <div className="h-2 w-3/5 rounded bg-white/10" />
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 0 && (
            <motion.div
              key={`step-0-${platform}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute inset-x-2 bottom-2 rounded-xl border border-white/10 bg-[#161618]/95 p-2 backdrop-blur"
            >
              <div className="flex items-center justify-center gap-4 text-gray-300">
                <ChevronLeft size={12} />
                <ChevronRight size={12} />
                <span className="relative flex h-7 w-7 items-center justify-center rounded-full bg-[#0A84FF]/20 text-[#5AC8FA]">
                  <span className="absolute inset-0 animate-ping rounded-full bg-[#0A84FF]/20" />
                  {platform === "android" ? (
                    <MoreVertical size={14} />
                  ) : (
                    <Share size={14} />
                  )}
                </span>
                <span className="text-[7px]">Safari</span>
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div
              key={`step-1-${platform}`}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="absolute inset-x-2 bottom-2 overflow-hidden rounded-xl border border-white/10 bg-[#161618]/98"
            >
              <div className="flex items-center gap-2 border-b border-white/10 px-2 py-2 text-[7px] text-gray-300">
                <PlusSquare size={12} className="text-[#5AC8FA]" />
                Sur l&apos;écran d&apos;accueil
              </div>
              <div className="flex items-center gap-2 px-2 py-2 text-[7px] text-gray-400">
                <Check size={11} /> Ajouter à l&apos;écran d&apos;accueil
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              key={`step-2-${platform}`}
              initial={{ opacity: 0, scale: 0.92 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="absolute inset-x-4 bottom-5 rounded-xl border border-white/10 bg-[#161618]/98 p-3 text-center"
            >
              <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-[#25D366]/20 text-[#25D366]">
                <Check size={17} />
              </div>
              <p className="mt-2 text-[8px] font-bold text-white">
                VoixAfrica+ est installée
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default function PwaInstallGuide({ onClose }: { onClose: () => void }) {
  const platform = useSyncExternalStore(
    subscribeNoop,
    detectPlatform,
    () => "desktop" as Platform,
  );
  const mounted = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  const [step, setStep] = useState(0);
  const steps = STEPS[platform];
  const current = steps[step];
  const StepIcon = current.icon;

  useEffect(() => {
    if (step >= steps.length - 1) return;
    const timer = window.setTimeout(() => setStep((value) => value + 1), 5000);
    return () => window.clearTimeout(timer);
  }, [step, steps.length]);

  if (!mounted) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Installer VoixAfrica+"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[calc(100dvh-2rem)] w-full max-w-2xl overflow-y-auto rounded-[2rem] border border-white/10 bg-[#111112] p-5 shadow-2xl md:p-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-4 top-4 z-10 text-gray-400 hover:text-white"
        >
          <X size={22} />
        </button>

        <div className="grid gap-6 md:grid-cols-[200px_1fr] md:items-center">
          <PhoneMockup platform={platform} step={step} />

          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.3em] text-[#F2A007]">
              {platform === "ios"
                ? "iPhone / iPad"
                : platform === "android"
                  ? "Android"
                  : "Ordinateur"}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
              Installer VoixAfrica+
            </h2>
            <p className="mt-2 text-sm text-gray-400">
              Accès plein écran, plus rapide, directement depuis votre écran
              d&apos;accueil.
            </p>

            {platform === "ios" && !isSafariIOS() && (
              <p className="mt-3 rounded-xl border border-[#F2A007]/30 bg-[#F2A007]/10 px-3 py-2 text-xs text-[#F2C15A]">
                Sur iPhone, l&apos;installation passe obligatoirement par
                <strong> Safari</strong>. Ouvrez cette page dans Safari, puis
                suivez les étapes.
              </p>
            )}

            <div className="mt-5 rounded-2xl border border-gray-800 bg-[#0B0B0C] p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#E84818]/15 text-[#F2A007]">
                  <StepIcon size={17} />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                    Étape {step + 1} / {steps.length}
                  </p>
                  <p className="font-bold text-white">{current.title}</p>
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-gray-400">
                {current.text}
              </p>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3">
              <div className="flex gap-1.5">
                {steps.map((_, index) => (
                  <button
                    key={index}
                    type="button"
                    aria-label={`Étape ${index + 1}`}
                    onClick={() => setStep(index)}
                    className={`h-1.5 rounded-full transition-all ${
                      index === step
                        ? "w-7 bg-[#E84818]"
                        : "w-3 bg-gray-700 hover:bg-gray-500"
                    }`}
                  />
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setStep((value) => Math.max(0, value - 1))}
                  disabled={step === 0}
                  className="rounded-full border border-gray-700 px-3 py-2 text-xs font-bold text-gray-300 disabled:opacity-40"
                >
                  Précédent
                </button>
                {step < steps.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setStep((value) => value + 1)}
                    className="rounded-full bg-[#E84818] px-4 py-2 text-xs font-bold text-white hover:bg-[#C93B12]"
                  >
                    Suivant
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onClose}
                    className="rounded-full bg-[#E84818] px-4 py-2 text-xs font-bold text-white hover:bg-[#C93B12]"
                  >
                    J&apos;ai compris
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>,
    document.body,
  );
}
