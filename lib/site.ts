function normalizeSiteUrl(value: string | undefined): string | null {
  if (!value) return null;

  // Vercel peut contenir une valeur vide ou des guillemets collés par erreur.
  const cleaned = value.trim().replace(/^["']|["']$/g, "");
  if (!cleaned) return null;

  try {
    const url = new URL(cleaned);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return `${url.origin}${url.pathname}`.replace(/\/+$/, "");
  } catch {
    return null;
  }
}

const rawUrl =
  normalizeSiteUrl(process.env["NEXT_PUBLIC_SITE_URL"]) ??
  (process.env["VERCEL_URL"]
    ? `https://${process.env["VERCEL_URL"]}`
    : "http://localhost:3000");

export const SITE_URL = rawUrl.replace(/\/+$/, "");

export const SITE_NAME = "VoixAfrica+";

export const SITE_DESCRIPTION =
  "La voix qui vous informe, vous inspire et vous propulse : actualités, culture, musique, sport et société panafricaines.";

export const SITE_LOCALE = "fr_FR";

export const SITE_LOGO = `${SITE_URL}/brand/voixafrica-logo-dark.png`;

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
