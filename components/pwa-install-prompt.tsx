"use client";

import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import PwaInstallGuide from "@/components/pwa-install-guide";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "va_pwa_dismissed";
const subscribeNoop = () => () => {};

interface PwaCopy {
  title: string;
  text: string;
  iconUrl: string;
}

const DEFAULT_COPY: PwaCopy = {
  title: "Installer l'application VoixAfrica+",
  text: "Accès rapide, plein écran, comme une vraie app.",
  iconUrl: "",
};

function isIosDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const ipad =
    navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return /iPhone|iPad|iPod/i.test(ua) || ipad;
}

function isAndroidDevice(): boolean {
  if (typeof navigator === "undefined") return false;
  return /Android/i.test(navigator.userAgent);
}

function isStandalone(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone ===
      true
  );
}

async function loadCopy(): Promise<PwaCopy> {
  try {
    const response = await fetch("/api/settings/public");
    if (!response.ok) return DEFAULT_COPY;
    const payload = (await response.json()) as { pwa?: Partial<PwaCopy> };
    return {
      title: payload.pwa?.title?.trim() || DEFAULT_COPY.title,
      text: payload.pwa?.text?.trim() || DEFAULT_COPY.text,
      iconUrl: payload.pwa?.iconUrl ?? "",
    };
  } catch {
    return DEFAULT_COPY;
  }
}

export default function PwaInstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null,
  );
  const [visible, setVisible] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [copy, setCopy] = useState<PwaCopy>(DEFAULT_COPY);
  const pathname = usePathname();

  const ios = useSyncExternalStore(
    subscribeNoop,
    isIosDevice,
    () => false,
  );
  const installed = useSyncExternalStore(subscribeNoop, isStandalone, () => true);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      if (process.env.NODE_ENV === "production") {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
      } else {
        navigator.serviceWorker
          .getRegistrations()
          .then((registrations) =>
            Promise.all(
              registrations.map((registration) => registration.unregister()),
            ),
          )
          .then(() => caches.keys())
          .then((keys) =>
            Promise.all(
              keys
                .filter((key) => key.startsWith("va-"))
                .map((key) => caches.delete(key)),
            ),
          )
          .catch(() => {});
      }
    }
  }, []);

  useEffect(() => {
    const openGuide = () => {
      setVisible(false);
      setGuideOpen(true);
    };
    window.addEventListener("va:open-install-guide", openGuide);

    const removeGuideListener = () =>
      window.removeEventListener("va:open-install-guide", openGuide);

    if (installed) return removeGuideListener;

    // La page /link et l'admin ont leurs propres boutons d'installation :
    // on garde uniquement l'écoute du guide, sans bannière automatique.
    if (pathname === "/link" || pathname?.startsWith("/admin")) {
      return removeGuideListener;
    }

    try {
      if (window.localStorage.getItem(DISMISS_KEY)) return removeGuideListener;
    } catch {
      return removeGuideListener;
    }

    void loadCopy().then(setCopy);

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
      window.setTimeout(() => setVisible(true), 5000);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);

    let iosTimer: number | undefined;
    if ((isIosDevice() || isAndroidDevice()) && !isStandalone()) {
      iosTimer = window.setTimeout(() => setVisible(true), 5000);
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("va:open-install-guide", openGuide);
      if (iosTimer) window.clearTimeout(iosTimer);
    };
  }, [installed, pathname]);

  function dismiss() {
    setVisible(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Stockage indisponible : la bannière reviendra à la prochaine visite.
    }
  }

  async function install() {
    if (!deferred) {
      setVisible(false);
      setGuideOpen(true);
      return;
    }
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") dismiss();
    setDeferred(null);
  }

  if (installed) return null;

  const showBanner =
    visible &&
    !guideOpen &&
    pathname !== "/link" &&
    !pathname?.startsWith("/admin");

  return (
    <>
      {showBanner && (
        <div className="fixed inset-x-4 bottom-[calc(env(safe-area-inset-bottom)+88px)] z-[74] mx-auto max-w-xl rounded-2xl border border-white/10 bg-[#111112]/95 p-4 shadow-2xl backdrop-blur md:bottom-6 md:left-auto md:right-6">
          <div className="flex items-start gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={copy.iconUrl || "/icon.png"}
              alt=""
              className="h-12 w-12 shrink-0 rounded-xl bg-[#0B0B0C] object-contain p-1"
            />
            <div className="min-w-0 flex-1">
              <p className="font-bold text-white">{copy.title}</p>
              <p className="mt-1 text-sm text-gray-400">
                {ios
                  ? "Sur iPhone, ajoutez VoixAfrica+ à votre écran d'accueil en 3 étapes."
                  : copy.text}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={install}
                  className="rounded-full bg-[#E84818] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
                >
                  {ios ? "Comment installer" : deferred ? "Installer" : "Voir le guide"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setVisible(false);
                    setGuideOpen(true);
                  }}
                  className="rounded-full border border-gray-700 px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:text-white"
                >
                  Guide animé
                </button>
                <button
                  type="button"
                  onClick={dismiss}
                  className="rounded-full px-3 py-2 text-sm font-medium text-gray-500 hover:text-white"
                >
                  Plus tard
                </button>
              </div>
            </div>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Fermer"
              className="text-gray-500 transition-colors hover:text-white"
            >
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      {guideOpen && (
        <PwaInstallGuide
          key={ios ? "ios" : "other"}
          onClose={() => setGuideOpen(false)}
        />
      )}
    </>
  );
}
