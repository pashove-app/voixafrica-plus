import { NextResponse, type NextRequest } from "next/server";
import { LOCALE_COOKIE, normalizeLocale } from "@/lib/i18n";

/** Mémorise la langue choisie puis revient sur la page d'origine. */
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const locale = normalizeLocale(url.searchParams.get("locale"));

  const requested = url.searchParams.get("next") ?? "/";
  const next =
    requested.startsWith("/") && !requested.startsWith("//")
      ? requested
      : "/";

  const response = NextResponse.redirect(new URL(next, url.origin));
  response.cookies.set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });

  return response;
}
