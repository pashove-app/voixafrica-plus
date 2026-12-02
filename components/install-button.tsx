"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { useInstalled } from "@/hooks/use-installed";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

const subscribeNoop = () => () => {};

function isIos(): boolean {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent;
  const ipad =
    navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return /iPhone|iPad|iPod/i.test(ua) || ipad;
}

export default function InstallButton() {
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(
    null,
  );
  const installed = useInstalled();
  const ios = useSyncExternalStore(subscribeNoop, isIos, () => false);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (installed) return null;

  return (
    <button
      type="button"
      onClick={async () => {
        if (deferred) {
          await deferred.prompt();
          await deferred.userChoice;
          setDeferred(null);
          return;
        }
        window.dispatchEvent(new Event("va:open-install-guide"));
      }}
      className="w-full rounded-full bg-[#E84818] px-6 py-4 text-sm font-bold text-white transition-transform hover:scale-[1.02] hover:bg-[#C93B12]"
    >
      {deferred
        ? "Installer l'application VoixAfrica+"
        : ios
          ? "Ajouter à l'écran d'accueil"
          : "Voir le guide d'installation"}
    </button>
  );
}
