import { cache } from "react";
import { db } from "./db";
import { withDbRetry } from "./db-retry";

export const AD_CAMPAIGNS_KEY = "ad_campaigns";

export type AdPlacement = "HOME_TOP" | "ARTICLE_END" | "LINK";

export const AD_PLACEMENTS: { value: AdPlacement; label: string }[] = [
  { value: "HOME_TOP", label: "Accueil — haut de page" },
  { value: "ARTICLE_END", label: "Article — fin de lecture" },
  { value: "LINK", label: "Le QG (/link)" },
];

export interface AdCampaign {
  id: string;
  name: string;
  placement: AdPlacement;
  imageUrl: string;
  targetUrl: string;
  active: boolean;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
}

function isPlacement(value: unknown): value is AdPlacement {
  return value === "HOME_TOP" || value === "ARTICLE_END" || value === "LINK";
}

function normalize(value: unknown): AdCampaign | null {
  if (!value || typeof value !== "object") return null;
  const item = value as Record<string, unknown>;
  if (
    typeof item.id !== "string" ||
    typeof item.name !== "string" ||
    typeof item.imageUrl !== "string" ||
    typeof item.targetUrl !== "string" ||
    !isPlacement(item.placement)
  ) {
    return null;
  }

  return {
    id: item.id,
    name: item.name.slice(0, 120),
    placement: item.placement,
    imageUrl: item.imageUrl,
    targetUrl: item.targetUrl,
    active: item.active !== false,
    startsAt: typeof item.startsAt === "string" ? item.startsAt : null,
    endsAt: typeof item.endsAt === "string" ? item.endsAt : null,
    createdAt:
      typeof item.createdAt === "string"
        ? item.createdAt
        : new Date(0).toISOString(),
  };
}

export const getAdCampaigns = cache(async (): Promise<AdCampaign[]> => {
  let row;
  try {
    row = await withDbRetry(async () =>
      db.orm.public.Setting.where({ key: AD_CAMPAIGNS_KEY }).first(),
    );
  } catch (error) {
    console.error(
      "[ads] lecture des campagnes impossible :",
      error instanceof Error ? error.message : error,
    );
    return [];
  }

  if (!row) return [];

  try {
    const parsed = JSON.parse(row.value);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map(normalize)
      .filter((item): item is AdCampaign => item !== null);
  } catch {
    return [];
  }
});

export async function saveAdCampaigns(campaigns: AdCampaign[]): Promise<void> {
  const value = JSON.stringify(campaigns);
  const existing = await db.orm.public.Setting.where({
    key: AD_CAMPAIGNS_KEY,
  }).first();

  if (existing) {
    await db.orm.public.Setting.where({ key: AD_CAMPAIGNS_KEY }).update({
      value,
      updatedAt: new Date(),
    });
  } else {
    await db.orm.public.Setting.create({
      key: AD_CAMPAIGNS_KEY,
      value,
      updatedAt: new Date(),
    });
  }
}

export function isCampaignLive(campaign: AdCampaign, now = new Date()): boolean {
  if (!campaign.active) return false;
  if (campaign.startsAt) {
    const start = new Date(`${campaign.startsAt}T00:00:00`);
    if (!Number.isNaN(start.getTime()) && now < start) return false;
  }
  if (campaign.endsAt) {
    const end = new Date(`${campaign.endsAt}T23:59:59`);
    if (!Number.isNaN(end.getTime()) && now > end) return false;
  }
  return true;
}

export const getActiveAd = cache(
  async (placement: AdPlacement): Promise<AdCampaign | null> => {
    const campaigns = await getAdCampaigns();
    return (
      campaigns
        .filter(
          (campaign) =>
            campaign.placement === placement && isCampaignLive(campaign),
        )
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null
    );
  },
);
