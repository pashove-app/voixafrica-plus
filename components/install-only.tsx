"use client";

import type { ReactNode } from "react";
import { useInstalled } from "@/hooks/use-installed";

/** Masque les parcours d'installation quand l'application est déjà installée. */
export default function InstallOnly({ children }: { children: ReactNode }) {
  const isInstalled = useInstalled();
  if (isInstalled) return null;
  return <>{children}</>;
}
