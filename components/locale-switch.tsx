"use client";

import { Fragment } from "react";
import { usePathname } from "next/navigation";
import { LOCALES } from "@/lib/i18n";
import { useLocale } from "@/components/locale-provider";

/**
 * Bascule FR / EN : le cookie est posé côté serveur par /api/locale, puis la
 * page est rechargée dans la langue choisie.
 */
export default function LocaleSwitch() {
  const pathname = usePathname();
  const current = useLocale();
  const next = encodeURIComponent(pathname || "/");

  return (
    <div className="flex items-center gap-2 text-sm font-medium text-gray-400">
      {LOCALES.map((locale, index) => (
        <Fragment key={locale}>
          {index > 0 && <span aria-hidden>|</span>}
          <a
            href={`/api/locale?locale=${locale}&next=${next}`}
            aria-current={current === locale ? "true" : undefined}
            className={
              current === locale
                ? "text-[#F2A007]"
                : "transition-colors hover:text-white"
            }
          >
            {locale.toUpperCase()}
          </a>
        </Fragment>
      ))}
    </div>
  );
}
