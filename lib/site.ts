const rawUrl =
  process.env["NEXT_PUBLIC_SITE_URL"] ??
  (process.env["VERCEL_URL"] ? `https://${process.env["VERCEL_URL"]}` : "http://localhost:3000");

export const SITE_URL = rawUrl.replace(/\/+$/, "");

export const SITE_NAME = "VoixAfrica+";

export const SITE_DESCRIPTION =
  "La voix qui vous informe, vous inspire et vous propulse : actualités, culture, musique, sport et société panafricaines.";

export const SITE_LOCALE = "fr_FR";

export const SITE_LOGO = `${SITE_URL}/brand/voixafrica-logo-dark.png`;

export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
