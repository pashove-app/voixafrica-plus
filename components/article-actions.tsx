"use client";

import { useState, useSyncExternalStore } from "react";
import {
  REACTION_TYPES,
  type ReactionCounts,
  type ReactionKey,
} from "@/lib/reactions";

const subscribeStorage = () => () => {};

function readStoredReaction(key: string): ReactionKey | null {
  try {
    return window.localStorage.getItem(key) as ReactionKey | null;
  } catch {
    // Stockage indisponible : l'utilisateur pourra revoter, sans gravité.
    return null;
  }
}

interface ArticleActionsProps {
  slug: string;
  title: string;
  initialCounts: ReactionCounts;
}

export default function ArticleActions({
  slug,
  title,
  initialCounts,
}: ArticleActionsProps) {
  const [counts, setCounts] = useState<ReactionCounts>(initialCounts);
  const [localSelected, setLocalSelected] = useState<ReactionKey | null>(null);
  const [pending, setPending] = useState<ReactionKey | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const storageKey = `va_reacted_${slug}`;

  // Réaction déjà enregistrée dans ce navigateur (lue sans effet React).
  const storedSelected = useSyncExternalStore(
    subscribeStorage,
    () => readStoredReaction(storageKey),
    () => null,
  );
  const selected = localSelected ?? storedSelected;

  async function react(type: ReactionKey) {
    if (selected || pending) return;
    setPending(type);
    setError(null);

    try {
      const response = await fetch(
        `/api/articles/${encodeURIComponent(slug)}/reactions`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type }),
        },
      );

      if (!response.ok) throw new Error("Réaction refusée");

      const data = (await response.json()) as { count: number };
      setCounts((previous) => ({ ...previous, [type]: data.count }));
      setLocalSelected(type);

      try {
        window.localStorage.setItem(storageKey, type);
      } catch {
        // Sans stockage local, le vote reste valable pour cette page.
      }
    } catch {
      setError("Impossible d'enregistrer votre réaction. Réessayez.");
    } finally {
      setPending(null);
    }
  }

  function currentUrl() {
    return typeof window === "undefined" ? "" : window.location.href;
  }

  function shareOn(network: "whatsapp" | "x") {
    const url = currentUrl();
    const text = `${title} — VoixAfrica+`;
    const target =
      network === "whatsapp"
        ? `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`
        : `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;

    window.open(target, "_blank", "noopener,noreferrer");
  }

  async function nativeShare() {
    const url = currentUrl();
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        // Partage annulé : on ne fait rien.
        return;
      }
    }
    await copyLink();
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(currentUrl());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setError("Copie impossible. Copiez l'adresse depuis la barre du navigateur.");
    }
  }

  return (
    <div className="mt-12 rounded-3xl border border-gray-800 bg-[#111112] p-6 md:p-8">
      <p className="text-xs font-bold uppercase tracking-widest text-[#F2A007]">
        Votre réaction
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {REACTION_TYPES.map((reaction) => {
          const isSelected = selected === reaction.key;
          return (
            <button
              key={reaction.key}
              type="button"
              onClick={() => react(reaction.key)}
              disabled={Boolean(selected) || pending !== null}
              aria-pressed={isSelected}
              className={`flex items-center justify-between gap-2 rounded-2xl border px-4 py-3 text-left transition-all ${
                isSelected
                  ? "border-[#E84818] bg-[#E84818]/15"
                  : "border-gray-800 bg-[#1A1A1A] hover:border-[#E84818]/60 disabled:opacity-50"
              }`}
            >
              <span className="flex items-center gap-2 text-sm font-medium text-white">
                <span aria-hidden>{reaction.emoji}</span>
                {reaction.label}
              </span>
              <span className="text-sm font-bold text-[#F2A007]">
                {pending === reaction.key ? "…" : counts[reaction.key]}
              </span>
            </button>
          );
        })}
      </div>

      {selected && (
        <p className="mt-3 text-sm text-gray-400">
          Merci, votre réaction est enregistrée.
        </p>
      )}
      {error && <p className="mt-3 text-sm text-[#E84818]">{error}</p>}

      <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-gray-800 pt-6">
        <span className="text-xs font-bold uppercase tracking-widest text-gray-500">
          Partager
        </span>
        <button
          type="button"
          onClick={() => shareOn("whatsapp")}
          className="rounded-full border border-gray-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-[#F2A007]"
        >
          WhatsApp
        </button>
        <button
          type="button"
          onClick={() => shareOn("x")}
          className="rounded-full border border-gray-800 px-4 py-2 text-sm font-medium text-white transition-colors hover:border-[#F2A007]"
        >
          X / Twitter
        </button>
        <button
          type="button"
          onClick={nativeShare}
          className="rounded-full bg-[#E84818] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
        >
          Partager
        </button>
        <button
          type="button"
          onClick={copyLink}
          className="rounded-full border border-gray-800 px-4 py-2 text-sm font-medium text-gray-300 transition-colors hover:border-[#F2A007] hover:text-white"
        >
          {copied ? "Lien copié ✓" : "Copier le lien"}
        </button>
      </div>
    </div>
  );
}
