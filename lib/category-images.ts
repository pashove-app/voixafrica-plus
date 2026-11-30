/** Visuels d'ambiance par rubrique (Unsplash, URLs vérifiées). */
export const CATEGORY_IMAGES: Record<string, string> = {
  actualites:
    "https://images.unsplash.com/photo-1516026672322-bc52d61a55d5?auto=format&fit=crop&q=80&w=1800",
  societe:
    "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&q=80&w=1800",
  musique:
    "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&q=80&w=1800",
  culture:
    "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&q=80&w=1800",
  sport:
    "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?auto=format&fit=crop&q=80&w=1800",
};

export const DEFAULT_CATEGORY_IMAGE = CATEGORY_IMAGES.actualites;

export function categoryImage(slug: string): string {
  return CATEGORY_IMAGES[slug] ?? DEFAULT_CATEGORY_IMAGE;
}
