import { getActiveAd, type AdPlacement } from "@/lib/ads";

export default async function AdSlot({
  placement,
  className = "",
}: {
  placement: AdPlacement;
  className?: string;
}) {
  const ad = await getActiveAd(placement);
  if (!ad) return null;

  return (
    <aside
      aria-label="Publicité"
      className={`overflow-hidden rounded-2xl border border-gray-800 bg-[#111112] ${className}`}
    >
      <div className="flex items-center justify-between px-4 py-2">
        <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-gray-600">
          Sponsorisé
        </span>
        <span className="text-[10px] uppercase tracking-widest text-gray-600">
          Publicité
        </span>
      </div>
      <a
        href={ad.targetUrl}
        target="_blank"
        rel="sponsored noopener noreferrer"
        className="group block"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={ad.imageUrl}
          alt={ad.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="h-auto max-h-[260px] w-full object-cover transition-transform duration-700 group-hover:scale-[1.01]"
        />
      </a>
    </aside>
  );
}
