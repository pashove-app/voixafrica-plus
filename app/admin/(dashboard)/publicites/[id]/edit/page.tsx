import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getAdCampaigns } from "@/lib/ads";
import AdForm from "../../ad-form";

export const instant = false;

export default async function EditAdPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ error?: string }>;
}) {
  await connection();
  const { id } = await params;
  const { error } = await searchParams;
  const campaigns = await getAdCampaigns();
  const campaign = campaigns.find((item) => item.id === id);

  if (!campaign) notFound();

  return (
    <div className="max-w-3xl">
      <Link
        href="/admin/publicites"
        className="text-sm text-gray-400 hover:text-white"
      >
        ← Régie pub
      </Link>
      <h1 className="mt-3 text-3xl font-extrabold tracking-tight">
        Modifier la campagne
      </h1>
      <p className="mt-2 text-sm text-gray-400">{campaign.name}</p>
      <AdForm campaign={campaign} error={error} />
    </div>
  );
}
