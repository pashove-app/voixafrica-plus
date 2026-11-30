import { cache } from "react";
import { db } from "./db";
import { withDbRetry } from "./db-retry";

export const LIVE_BANNER_KEY = "live_banner";

export interface LiveBannerSettings {
  enabled: boolean;
  message: string;
  url: string;
}

export const DEFAULT_LIVE_BANNER: LiveBannerSettings = {
  enabled: false,
  message:
    "Suivez l'actualité panafricaine en continu sur VoixAfrica+",
  url: "",
};

export const getLiveBanner = cache(async (): Promise<LiveBannerSettings> => {
  let row;
  try {
    row = await withDbRetry(async () =>
      db.orm.public.Setting.where({ key: LIVE_BANNER_KEY }).first(),
    );
  } catch (error) {
    // Un incident base ne doit jamais faire tomber tout le site : bandeau masqué.
    console.error(
      "[settings] lecture du bandeau impossible :",
      error instanceof Error ? error.message : error,
    );
    return DEFAULT_LIVE_BANNER;
  }

  if (!row) return DEFAULT_LIVE_BANNER;

  try {
    const parsed = JSON.parse(row.value) as Partial<LiveBannerSettings>;
    return {
      enabled: parsed.enabled === true,
      message:
        typeof parsed.message === "string" && parsed.message.trim().length > 0
          ? parsed.message
          : DEFAULT_LIVE_BANNER.message,
      url: typeof parsed.url === "string" ? parsed.url : "",
    };
  } catch {
    return DEFAULT_LIVE_BANNER;
  }
});

export async function saveLiveBanner(
  settings: LiveBannerSettings,
): Promise<void> {
  const value = JSON.stringify(settings);
  const existing = await db.orm.public.Setting.where({
    key: LIVE_BANNER_KEY,
  }).first();

  if (existing) {
    await db.orm.public.Setting.where({ key: LIVE_BANNER_KEY }).update({
      value,
      updatedAt: new Date(),
    });
  } else {
    await db.orm.public.Setting.create({
      key: LIVE_BANNER_KEY,
      value,
      updatedAt: new Date(),
    });
  }
}

export const SITE_SETTINGS_KEY = "site_settings";

export interface SocialSettings {
  youtube: string;
  tiktok: string;
  instagram: string;
  facebook: string;
  whatsapp: string;
}

export interface PwaSettings {
  title: string;
  text: string;
  iconUrl: string;
}

export interface SiteSettings {
  socials: SocialSettings;
  pwa: PwaSettings;
  /** Numéro WhatsApp dédié à l'assistant Vérif (facultatif). */
  aiWhatsapp: string;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  socials: {
    youtube: "https://www.youtube.com/@voixafricaplus",
    tiktok: "https://www.tiktok.com/@voixafricaplus",
    instagram: "https://www.instagram.com/voixafricaplus",
    facebook: "https://www.facebook.com/voixafricaplus",
    whatsapp: "https://wa.me/22370000000",
  },
  pwa: {
    title: "Installer l'application VoixAfrica+",
    text: "Accès rapide, plein écran, comme une vraie app.",
    iconUrl: "",
  },
  aiWhatsapp: "",
};

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  let row;
  try {
    row = await withDbRetry(async () =>
      db.orm.public.Setting.where({ key: SITE_SETTINGS_KEY }).first(),
    );
  } catch (error) {
    console.error(
      "[settings] lecture des réglages du site impossible :",
      error instanceof Error ? error.message : error,
    );
    return DEFAULT_SITE_SETTINGS;
  }

  if (!row) return DEFAULT_SITE_SETTINGS;

  try {
    const parsed = JSON.parse(row.value) as Partial<SiteSettings>;
    const socials: Partial<SocialSettings> = parsed.socials ?? {};
    const pwa: Partial<PwaSettings> = parsed.pwa ?? {};
    return {
      socials: {
        youtube: pickUrl(socials.youtube, DEFAULT_SITE_SETTINGS.socials.youtube),
        tiktok: pickUrl(socials.tiktok, DEFAULT_SITE_SETTINGS.socials.tiktok),
        instagram: pickUrl(
          socials.instagram,
          DEFAULT_SITE_SETTINGS.socials.instagram,
        ),
        facebook: pickUrl(
          socials.facebook,
          DEFAULT_SITE_SETTINGS.socials.facebook,
        ),
        whatsapp: pickUrl(
          socials.whatsapp,
          DEFAULT_SITE_SETTINGS.socials.whatsapp,
        ),
      },
      pwa: {
        title:
          typeof pwa.title === "string" && pwa.title.trim().length > 0
            ? pwa.title.trim().slice(0, 80)
            : DEFAULT_SITE_SETTINGS.pwa.title,
        text:
          typeof pwa.text === "string" && pwa.text.trim().length > 0
            ? pwa.text.trim().slice(0, 160)
            : DEFAULT_SITE_SETTINGS.pwa.text,
        iconUrl: typeof pwa.iconUrl === "string" ? pwa.iconUrl : "",
      },
      aiWhatsapp:
        typeof parsed.aiWhatsapp === "string"
          ? pickUrl(parsed.aiWhatsapp, "")
          : "",
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
});

function pickUrl(value: unknown, fallback: string): string {
  return typeof value === "string" && /^https?:\/\/\S+$/i.test(value)
    ? value
    : fallback;
}

export async function saveSiteSettings(
  settings: SiteSettings,
): Promise<void> {
  const value = JSON.stringify(settings);
  const existing = await db.orm.public.Setting.where({
    key: SITE_SETTINGS_KEY,
  }).first();

  if (existing) {
    await db.orm.public.Setting.where({ key: SITE_SETTINGS_KEY }).update({
      value,
      updatedAt: new Date(),
    });
  } else {
    await db.orm.public.Setting.create({
      key: SITE_SETTINGS_KEY,
      value,
      updatedAt: new Date(),
    });
  }
}

export const HONORS_PHASE_KEY = "honors_phase";

export type HonorsPhase = "proposals" | "voting" | "results";

export const getHonorsPhase = cache(async (): Promise<HonorsPhase> => {
  try {
    const row = await withDbRetry(async () =>
      db.orm.public.Setting.where({ key: HONORS_PHASE_KEY }).first(),
    );
    if (row?.value === "voting" || row?.value === "results") return row.value;
    return "proposals";
  } catch {
    return "proposals";
  }
});

export async function saveHonorsPhase(phase: HonorsPhase): Promise<void> {
  const existing = await db.orm.public.Setting.where({
    key: HONORS_PHASE_KEY,
  }).first();

  if (existing) {
    await db.orm.public.Setting.where({ key: HONORS_PHASE_KEY }).update({
      value: phase,
      updatedAt: new Date(),
    });
  } else {
    await db.orm.public.Setting.create({
      key: HONORS_PHASE_KEY,
      value: phase,
      updatedAt: new Date(),
    });
  }
}
