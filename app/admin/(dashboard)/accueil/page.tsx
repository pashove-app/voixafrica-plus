import { connection } from "next/server";
import { getHomeContent } from "@/lib/home-content";
import HomeForm from "./home-form";

export const instant = false;

export default async function AdminHomePage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await connection();
  const { saved, error } = await searchParams;
  const content = await getHomeContent();

  return (
    <div className="max-w-5xl">
      <h1 className="text-3xl font-extrabold tracking-tight">
        Page d&apos;accueil
      </h1>
      <p className="mt-2 text-sm text-gray-400">
        Les 5 diapositives du carrousel, les blocs Hall of Fame et Pashove :
        images, textes FR/EN et liens. Les modifications sont immédiates sur le
        site public.
      </p>

      {saved && (
        <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          Page d&apos;accueil mise à jour.
        </p>
      )}
      {error === "image" && (
        <p className="mt-6 rounded-xl border border-[#E84818]/40 bg-[#E84818]/10 px-4 py-3 text-sm text-[#E84818]">
          Une image n&apos;a pas pu être envoyée (JPEG, PNG, WebP ou AVIF,
          5 Mo max).
        </p>
      )}

      <HomeForm content={content} />
    </div>
  );
}
