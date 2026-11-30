"use client";

import { useEffect } from "react";

/**
 * Incrémente le compteur de vues une seule fois par session et par article.
 * Côté client (et non au rendu serveur) pour ne pas compter les prefetchs
 * de Next ni les doubles rendus de React en développement.
 */
export default function ViewTracker({ slug }: { slug: string }) {
  useEffect(() => {
    const key = `va_viewed_${slug}`;

    try {
      if (window.sessionStorage.getItem(key)) return;
      window.sessionStorage.setItem(key, "1");
    } catch {
      // Stockage indisponible (navigation privée) : on compte quand même.
    }

    void fetch(`/api/articles/${encodeURIComponent(slug)}/views`, {
      method: "POST",
      keepalive: true,
    }).catch(() => {});
  }, [slug]);

  return null;
}
