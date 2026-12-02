import { connection } from "next/server";
import { GRADIENTS } from "@/lib/gradients";
import { getLinkContent } from "@/lib/link-content";
import { getSiteSettings } from "@/lib/settings";

export const instant = false;

const INPUT =
  "w-full rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-2.5 text-white outline-none transition-colors focus:border-[#F2A007]";
const LABEL = "mb-1 block text-xs font-medium text-gray-400";

const SOCIALS = [
  { key: "youtube", label: "YouTube" },
  { key: "tiktok", label: "TikTok" },
  { key: "instagram", label: "Instagram" },
  { key: "facebook", label: "Facebook" },
] as const;

export default async function AdminLinkPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await connection();
  const [{ saved, error }, content, site] = await Promise.all([
    searchParams,
    getLinkContent(),
    getSiteSettings(),
  ]);

  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-extrabold tracking-tight">Page /link</h1>
      <p className="mt-2 text-sm text-gray-400">
        Personnalisez la page « Le QG » : couverture, avatar, texte, dégradé et
        visuels des réseaux sociaux. Les liens eux-mêmes se règlent dans
        Réglages.
      </p>

      {saved && (
        <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          Page /link mise à jour.
        </p>
      )}
      {error && (
        <p className="mt-6 rounded-xl border border-[#E84818]/40 bg-[#E84818]/10 px-4 py-3 text-sm text-[#E84818]">
          Enregistrement impossible : vérifiez les images et les URLs (4 Mo max).
        </p>
      )}

      <form
        action="/api/admin/lien"
        method="post"
        encType="multipart/form-data"
        className="mt-8 space-y-6 rounded-2xl border border-gray-800 bg-[#111112] p-6 md:p-8"
      >
        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <p className={LABEL}>Image de couverture</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={content.coverImage}
              alt=""
              className="mb-2 h-28 w-full rounded-xl border border-gray-800 object-cover"
            />
            <input
              name="coverImageUrl"
              type="text"
              defaultValue={content.coverImage}
              className={INPUT}
            />
            <input
              name="coverImage"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="mt-2 block w-full text-xs text-gray-400 file:mr-3 file:rounded-full file:border-0 file:bg-[#1A1A1A] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white"
            />
          </div>

          <div>
            <p className={LABEL}>Avatar / logo</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={content.avatarImage}
              alt=""
              className="mb-2 h-28 w-28 rounded-full border border-gray-800 bg-[#0B0B0C] object-contain p-2"
            />
            <input
              name="avatarImageUrl"
              type="text"
              defaultValue={content.avatarImage}
              className={INPUT}
            />
            <input
              name="avatarImage"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="mt-2 block w-full text-xs text-gray-400 file:mr-3 file:rounded-full file:border-0 file:bg-[#1A1A1A] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white"
            />
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          <div>
            <label htmlFor="link-tagline" className={LABEL}>
              Phrase d&apos;accroche
            </label>
            <textarea
              id="link-tagline"
              name="tagline"
              rows={2}
              maxLength={240}
              defaultValue={content.tagline}
              className={INPUT}
            />
          </div>
          <div>
            <label htmlFor="link-background" className={LABEL}>
              Dégradé de fond
            </label>
            <select
              id="link-background"
              name="background"
              defaultValue={content.background}
              className={INPUT}
            >
              {GRADIENTS.map((gradient) => (
                <option key={gradient.key} value={gradient.key}>
                  {gradient.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm font-bold text-white">
            Liens des réseaux sociaux
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              { key: "youtube", label: "YouTube", value: site.socials.youtube },
              { key: "tiktok", label: "TikTok", value: site.socials.tiktok },
              { key: "instagram", label: "Instagram", value: site.socials.instagram },
              { key: "facebook", label: "Facebook", value: site.socials.facebook },
              { key: "whatsapp", label: "WhatsApp", value: site.socials.whatsapp },
            ].map((social) => (
              <div key={social.key}>
                <label
                  htmlFor={`link-${social.key}-url`}
                  className={LABEL}
                >
                  {social.label}
                </label>
                <input
                  id={`link-${social.key}-url`}
                  name={`${social.key}Url`}
                  type="url"
                  defaultValue={social.value}
                  className={INPUT}
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <p className="mb-3 text-sm font-bold text-white">
            Visuels des réseaux sociaux
          </p>
          <div className="grid gap-5 sm:grid-cols-2">
            {SOCIALS.map((social) => (
              <div
                key={social.key}
                className="rounded-2xl border border-gray-800 bg-[#0B0B0C] p-4"
              >
                <p className={LABEL}>{social.label}</p>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={content.socialImages[social.key]}
                  alt=""
                  className="mb-2 h-24 w-full rounded-xl border border-gray-800 object-cover"
                />
                <input
                  name={`${social.key}ImageUrl`}
                  type="text"
                  defaultValue={content.socialImages[social.key]}
                  className={INPUT}
                />
                <input
                  name={`${social.key}Image`}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/avif"
                  className="mt-2 block w-full text-xs text-gray-400 file:mr-3 file:rounded-full file:border-0 file:bg-[#1A1A1A] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white"
                />
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white hover:bg-[#C93B12]"
        >
          Enregistrer la page /link
        </button>
      </form>
    </div>
  );
}
