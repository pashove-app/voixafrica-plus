import { connection } from "next/server";
import { getLiveBanner } from "@/lib/settings";

/**
 * Bandeau « EN DIRECT » piloté depuis /admin/settings.
 * Rendu serveur, dans une frontière Suspense du header.
 */
export default async function LiveBanner() {
  await connection();

  const banner = await getLiveBanner();
  if (!banner.enabled) return null;

  return (
    <div className="relative z-40 w-full bg-[#E84818] text-white">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2">
        <span className="flex shrink-0 items-center gap-2 rounded-sm bg-white px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#E84818]">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#E84818]" />
          En direct
        </span>

        <div className="relative flex-1 overflow-hidden">
          <div className="flex w-max animate-marquee">
            <span className="pr-16 text-sm font-medium">{banner.message}</span>
            <span aria-hidden="true" className="pr-16 text-sm font-medium">
              {banner.message}
            </span>
          </div>
        </div>

        {banner.url && (
          <a
            href={banner.url}
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0 rounded-full bg-black/25 px-3 py-1 text-xs font-bold transition-colors hover:bg-black/40"
          >
            Regarder →
          </a>
        )}
      </div>
    </div>
  );
}
