import { cache } from "react";
import { db } from "./db";
import { withDbRetry } from "./db-retry";

export const PAGE_IMAGES_KEY = "page_images";

export interface PageImageSlot {
  path: string;
  label: string;
  fallback: string;
}

export const PAGE_IMAGE_SLOTS: PageImageSlot[] = [
  {
    path: "/formats",
    label: "Formats",
    fallback:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&q=80&w=1800",
  },
  {
    path: "/tv",
    label: "VoixAfrica+ TV",
    fallback:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&q=80&w=1800",
  },
  {
    path: "/shorts",
    label: "Shorts",
    fallback:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=1800",
  },
  {
    path: "/interviews",
    label: "Interviews",
    fallback:
      "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&q=80&w=1800",
  },
  {
    path: "/dossiers",
    label: "Dossiers",
    fallback:
      "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=1800",
  },
  {
    path: "/honors",
    label: "Honors",
    fallback:
      "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=1800",
  },
  {
    path: "/hall-of-fame",
    label: "Hall of Fame",
    fallback:
      "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?auto=format&fit=crop&q=80&w=1800",
  },
  {
    path: "/evenements",
    label: "Événements",
    fallback:
      "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?auto=format&fit=crop&q=80&w=1800",
  },
  {
    path: "/explorer-afrique",
    label: "Explorer l'Afrique",
    fallback:
      "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=1800",
  },
  {
    path: "/pays",
    label: "Fiches pays",
    fallback:
      "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=1800",
  },
  {
    path: "/pashove",
    label: "Pashove",
    fallback:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=1800",
  },
  {
    path: "/studio",
    label: "Studio",
    fallback:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&q=80&w=1800",
  },
  {
    path: "/publicite",
    label: "Publicité",
    fallback:
      "https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&q=80&w=1800",
  },
  {
    path: "/contact",
    label: "Contact",
    fallback: "",
  },
  {
    path: "/recherche",
    label: "Recherche",
    fallback: "",
  },
  {
    path: "/proposer-un-sujet",
    label: "Proposer un sujet",
    fallback: "",
  },
  {
    path: "/verification",
    label: "Vérification IA",
    fallback:
      "https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&q=80&w=1800",
  },
];

export type PageImageMap = Record<string, string>;

export const getPageImages = cache(async (): Promise<PageImageMap> => {
  try {
    const row = await withDbRetry(async () =>
      db.orm.public.Setting.where({ key: PAGE_IMAGES_KEY }).first(),
    );
    if (!row) return {};
    const parsed = JSON.parse(row.value) as Record<string, unknown>;
    const result: PageImageMap = {};
    for (const slot of PAGE_IMAGE_SLOTS) {
      const value = parsed[slot.path];
      if (typeof value === "string" && /^https?:\/\/\S+$/i.test(value)) {
        result[slot.path] = value;
      }
    }
    return result;
  } catch {
    return {};
  }
});

export async function getPageImage(
  path: string,
  fallback = "",
): Promise<string> {
  const images = await getPageImages();
  return images[path] ?? fallback;
}

export async function savePageImages(images: PageImageMap): Promise<void> {
  const value = JSON.stringify(images);
  const existing = await db.orm.public.Setting.where({
    key: PAGE_IMAGES_KEY,
  }).first();

  if (existing) {
    await db.orm.public.Setting.where({ key: PAGE_IMAGES_KEY }).update({
      value,
      updatedAt: new Date(),
    });
  } else {
    await db.orm.public.Setting.create({
      key: PAGE_IMAGES_KEY,
      value,
      updatedAt: new Date(),
    });
  }
}
