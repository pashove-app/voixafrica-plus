"use client";

import { useSyncExternalStore } from "react";

const QUERY = "(display-mode: standalone)";

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};

  const media = window.matchMedia(QUERY);
  media.addEventListener?.("change", callback);
  // Vérifie immédiatement après le montage (React ne relit pas toujours
  // l'instantané si l'abonnement est vide).
  callback();

  return () => media.removeEventListener?.("change", callback);
}

function getSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(QUERY).matches;
}

/** true lorsque le site tourne comme application installée. */
export function useInstalled(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
