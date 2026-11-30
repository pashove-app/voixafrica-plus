"use client";

import { X } from "lucide-react";
import { useEffect, useState } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const DISMISS_KEY = "va_pwa_dismissed";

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

export default function PwaInstallPrompt() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null,
  );
  const [visible, setVisible] = useState(false);
  const [copy, setCopy] = useState<PwaCopy>(DEFAULT_COPY);

  useEffect(() => {
    if ("serviceWorker" in navigator) {
      if (process.env.NODE_ENV === "production") {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
      } else {
        // En développement, on retire le service worker et ses caches posés
        // par un `next start` local : sinon le navigateur sert des pages figées.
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

    try {
      if (window.localStorage.getItem(DISMISS_KEY)) return;
    } catch {
      return;
    }

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);

      fetch("/api/settings/public")
        .then((response) => (response.ok ? response.json() : null))
        .then((payload: { pwa?: Partial<PwaCopy> } | null) => {
          if (!payload?.pwa) return;
          setCopy({
            title: payload.pwa.title?.trim() || DEFAULT_COPY.title,
            text: payload.pwa.text?.trim() || DEFAULT_COPY.text,
            iconUrl: payload.pwa.iconUrl ?? "",
          });
        })
        .catch(() => {});

      window.setTimeout(() => setVisible(true), 5000);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  function dismiss() {
    setVisible(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      // Stockage indisponible : la bannière reviendra à la prochaine visite.
    }
  }

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    const choice = await deferred.userChoice;
    if (choice.outcome === "accepted") dismiss();
    setDeferred(null);
  }

  if (!visible || !deferred) return null;

  return (
    <div className="fixed inset-x-4 bottom-4 z-[70] mx-auto max-w-xl rounded-2xl border border-white/10 bg-[#111112]/95 p-4 shadow-2xl backdrop-blur md:left-auto md:right-6 md:bottom-6">
      <div className="flex items-start gap-3">
        <img
          src={copy.iconUrl || "/icon.png"}
          alt=""
          className="h-12 w-12 shrink-0 rounded-xl bg-[#0B0B0C] object-contain p-1"
        />
        <div className="min-w-0 flex-1">
          <p className="font-bold text-white">{copy.title}</p>
          <p className="mt-1 text-sm text-gray-400">{copy.text}</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              onClick={install}
              className="rounded-full bg-[#E84818] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
            >
              Installer
            </button>
            <button
              type="button"
              onClick={dismiss}
              className="rounded-full border border-gray-700 px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:text-white"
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
  );
}
