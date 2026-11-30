import { connection } from "next/server";
import { PAGE_IMAGE_SLOTS, getPageImages } from "@/lib/page-images";

export const instant = false;

export default async function AdminImagesPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await connection();
  const [{ saved, error }, overrides] = await Promise.all([
    searchParams,
    getPageImages(),
  ]);

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-extrabold tracking-tight">Images des pages</h1>
      <p className="mt-2 text-sm text-gray-400">
        Remplacez l&apos;image d&apos;en-tête des pages publiques. Les images de
        l&apos;accueil se règlent dans « Page d&apos;accueil », celles des
        articles, événements et fiches Hall of Fame dans leurs formulaires
        dédiés.
      </p>

      {saved && (
        <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          Images enregistrées.
        </p>
      )}
      {error === "image" && (
        <p className="mt-6 rounded-xl border border-[#E84818]/40 bg-[#E84818]/10 px-4 py-3 text-sm text-[#E84818]">
          Une image n&apos;a pas pu être envoyée (JPEG, PNG, WebP ou AVIF,
          5 Mo max).
        </p>
      )}

      <form
        action="/api/admin/page-images"
        method="post"
        encType="multipart/form-data"
        className="mt-8 space-y-4"
      >
        {PAGE_IMAGE_SLOTS.map((slot, index) => {
          const current = overrides[slot.path] ?? slot.fallback;
          return (
            <div
              key={slot.path}
              className="rounded-2xl border border-gray-800 bg-[#111112] p-5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-bold text-white">{slot.label}</p>
                <p className="text-xs uppercase tracking-widest text-gray-500">
                  {slot.path}
                </p>
              </div>
              <div className="mt-3 flex flex-col gap-4 md:flex-row">
                {current ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={current}
                    alt=""
                    className="h-24 w-full rounded-xl border border-gray-800 object-cover md:w-44"
                  />
                ) : (
                  <div className="flex h-24 w-full items-center justify-center rounded-xl border border-dashed border-gray-700 text-xs text-gray-500 md:w-44">
                    Aucune image
                  </div>
                )}
                <div className="min-w-0 flex-1 space-y-2">
                  <label
                    htmlFor={`image-url-${index}`}
                    className="sr-only"
                  >
                    URL de l&apos;image — {slot.label}
                  </label>
                  <input
                    id={`image-url-${index}`}
                    name={`imageUrl_${index}`}
                    type="url"
                    defaultValue={overrides[slot.path] ?? ""}
                    placeholder={slot.fallback || "https://…"}
                    className="w-full rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-2.5 text-white outline-none focus:border-[#F2A007]"
                  />
                  <label
                    htmlFor={`image-file-${index}`}
                    className="sr-only"
                  >
                    Envoyer une image — {slot.label}
                  </label>
                  <input
                    id={`image-file-${index}`}
                    name={`image_${index}`}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="block w-full text-xs text-gray-400 file:mr-3 file:rounded-full file:border-0 file:bg-[#1A1A1A] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white hover:file:bg-[#262626]"
                  />
                  <p className="text-xs text-gray-500">
                    Vider le champ URL rétablit l&apos;image par défaut.
                  </p>
                </div>
              </div>
            </div>
          );
        })}

        <button
          type="submit"
          className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white hover:bg-[#C93B12]"
        >
          Enregistrer les images
        </button>
      </form>
    </div>
  );
}
