"use client";

import {
  createContext,
  useContext,
  useEffect,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  LOCALE_COOKIE,
  getMessages,
  normalizeLocale,
  type Locale,
  type Messages,
} from "@/lib/i18n";

const LocaleContext = createContext<Locale>("fr");

function readLocaleCookie(): Locale {
  if (typeof document === "undefined") return "fr";
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]*)`),
  );
  return normalizeLocale(match?.[1] ? decodeURIComponent(match[1]) : null);
}

// Le cookie ne change qu'au rechargement complet (bascule FR/EN).
const subscribe = () => () => {};

export function LocaleProvider({ children }: { children: ReactNode }) {
  // `getServerSnapshot` garde le rendu serveur en FR ; le client bascule
  // ensuite sur la langue du cookie sans casser l'hydratation.
  const locale = useSyncExternalStore(
    subscribe,
    readLocaleCookie,
    () => "fr" as Locale,
  );

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  return (
    <LocaleContext.Provider value={locale}>{children}</LocaleContext.Provider>
  );
}

export function useLocale(): Locale {
  return useContext(LocaleContext);
}

export function useMessages(): Messages {
  return getMessages(useContext(LocaleContext));
}
