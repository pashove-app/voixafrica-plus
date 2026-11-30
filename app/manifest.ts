import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";
import { getSiteSettings } from "@/lib/settings";

// L'icône et le texte de l'application sont pilotés depuis /admin/settings.
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  await connection();

  const settings = await getSiteSettings();
  const icon = settings.pwa.iconUrl || "/icon.png";
  const iconType = icon.endsWith(".webp")
    ? "image/webp"
    : icon.endsWith(".avif")
      ? "image/avif"
      : icon.endsWith(".jpg") || icon.endsWith(".jpeg")
        ? "image/jpeg"
        : "image/png";

  return {
    name: `${SITE_NAME} — Le QG de l'information panafricaine`,
    short_name: SITE_NAME,
    description: SITE_DESCRIPTION,
    id: "/",
    start_url: "/?source=pwa",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0B0B0C",
    theme_color: "#E84818",
    lang: "fr",
    categories: ["news", "magazines"],
    icons: [
      {
        src: icon,
        sizes: "512x512",
        type: iconType,
        purpose: "any",
      },
      {
        src: icon,
        sizes: "512x512",
        type: iconType,
        purpose: "maskable",
      },
    ],
  };
}
