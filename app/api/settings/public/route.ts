import { getSiteSettings } from "@/lib/settings";

/** Réglages publics consommés par la bannière d'installation PWA. */
export async function GET() {
  const settings = await getSiteSettings();

  return Response.json(
    {
      pwa: {
        title: settings.pwa.title,
        text: settings.pwa.text,
        iconUrl: settings.pwa.iconUrl,
      },
      socials: settings.socials,
    },
    {
      headers: { "Cache-Control": "public, max-age=60, s-maxage=300" },
    },
  );
}
