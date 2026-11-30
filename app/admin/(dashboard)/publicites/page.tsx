import Link from "next/link";
import { connection } from "next/server";
import ConfirmDeleteButton from "@/components/admin/confirm-delete";
import {
  AD_PLACEMENTS,
  getAdCampaigns,
  isCampaignLive,
} from "@/lib/ads";

export const instant = false;

function placementLabel(value: string) {
  return AD_PLACEMENTS.find((item) => item.value === value)?.label ?? value;
}

export default async function AdminAdsPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string; updated?: string; deleted?: string }>;
}) {
  await connection();
  const { created, updated, deleted } = await searchParams;
  const campaigns = await getAdCampaigns();

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Régie pub</h1>
          <p className="mt-2 text-sm text-gray-400">
            {campaigns.length} campagne{campaigns.length > 1 ? "s" : ""} ·
            visuels sponsorisés affichés sur le site public.
          </p>
        </div>
        <Link
          href="/admin/publicites/new"
          className="rounded-full bg-[#E84818] px-5 py-3 text-sm font-bold text-white hover:bg-[#C93B12]"
        >
          + Nouvelle campagne
        </Link>
      </div>

      {created && (
        <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          Campagne créée.
        </p>
      )}
      {updated && (
        <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          Campagne mise à jour.
        </p>
      )}
      {deleted && (
        <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          Campagne supprimée.
        </p>
      )}

      <div className="mt-8 overflow-hidden rounded-2xl border border-gray-800">
        {campaigns.length === 0 ? (
          <p className="bg-[#111112] p-6 text-sm text-gray-400">
            Aucune campagne. Créez la première pour afficher un visuel
            sponsorisé.
          </p>
        ) : (
          <ul className="divide-y divide-gray-800">
            {campaigns.map((campaign) => {
              const live = isCampaignLive(campaign);
              return (
                <li key={campaign.id} className="bg-[#111112] px-5 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex min-w-0 items-center gap-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={campaign.imageUrl}
                        alt=""
                        className="h-14 w-24 rounded-lg border border-gray-800 object-cover"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-white">
                          {campaign.name}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          {placementLabel(campaign.placement)}
                          {campaign.startsAt ? ` · dès ${campaign.startsAt}` : ""}
                          {campaign.endsAt ? ` · jusqu'au ${campaign.endsAt}` : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wider ${
                          live
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-gray-700/40 text-gray-400"
                        }`}
                      >
                        {live ? "En diffusion" : "Inactive"}
                      </span>
                      <Link
                        href={`/admin/publicites/${campaign.id}/edit`}
                        className="rounded-full border border-gray-700 px-3 py-1 text-xs font-medium text-gray-300 hover:text-white"
                      >
                        Modifier
                      </Link>
                      <form action="/api/admin/ads" method="post">
                        <input type="hidden" name="id" value={campaign.id} />
                        <button
                          name="action"
                          value="toggle"
                          className="rounded-full border border-gray-700 px-3 py-1 text-xs font-medium text-gray-300 hover:text-white"
                        >
                          {campaign.active ? "Désactiver" : "Activer"}
                        </button>
                      </form>
                      <ConfirmDeleteButton
                        action="/api/admin/ads"
                        id={campaign.id}
                        message="Supprimer définitivement cette campagne ?"
                      />
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
