import { connection } from "next/server";
import { getLiveBanner, getSiteSettings } from "@/lib/settings";

export const instant = false;

const INPUT =
  "w-full rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]";

const ERROR_MESSAGES: Record<string, string> = {
  url: "L'adresse du direct doit commencer par http:// ou https://.",
  liens:
    "Chaque réseau social doit avoir une adresse commençant par http:// ou https://.",
  icone: "L'icône n'a pas pu être envoyée (JPEG, PNG, WebP ou AVIF, 5 Mo max).",
};

export default async function AdminSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ saved?: string; error?: string }>;
}) {
  await connection();

  const { saved, error } = await searchParams;
  const [banner, site] = await Promise.all([
    getLiveBanner(),
    getSiteSettings(),
  ]);

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-extrabold tracking-tight">Réglages</h1>
      <p className="mt-2 text-sm text-gray-400">
        Bandeau EN DIRECT, application PWA et réseaux sociaux du site public.
      </p>

      {saved && (
        <p className="mt-6 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          {saved === "site"
            ? "Réglages de l'application enregistrés."
            : "Bandeau enregistré. Le site est à jour."}
        </p>
      )}
      {error && ERROR_MESSAGES[error] && (
        <p className="mt-6 rounded-xl border border-[#E84818]/40 bg-[#E84818]/10 px-4 py-3 text-sm text-[#E84818]">
          {ERROR_MESSAGES[error]}
        </p>
      )}

      <form
        action="/api/admin/settings"
        method="post"
        className="mt-8 space-y-6 rounded-2xl border border-gray-800 bg-[#111112] p-6 md:p-8"
      >
        <input type="hidden" name="formType" value="live" />

        <div>
          <h2 className="text-lg font-bold text-white">Bandeau EN DIRECT</h2>
          <p className="mt-1 text-sm text-gray-400">
            Affiché sous l&apos;en-tête, sur toutes les pages publiques.
          </p>
        </div>

        <label className="flex items-start gap-4">
          <input
            type="checkbox"
            name="enabled"
            defaultChecked={banner.enabled}
            className="mt-1 h-5 w-5 accent-[#E84818]"
          />
          <span>
            <span className="block font-bold text-white">
              Activer le bandeau EN DIRECT
            </span>
            <span className="mt-1 block text-sm text-gray-400">
              Affiche le bandeau rouge sur tout le site.
            </span>
          </span>
        </label>

        <div>
          <label
            htmlFor="message"
            className="mb-1 block text-sm font-medium text-gray-300"
          >
            Message diffusé
          </label>
          <textarea
            id="message"
            name="message"
            rows={3}
            maxLength={200}
            defaultValue={banner.message}
            className={INPUT}
          />
          <p className="mt-1 text-xs text-gray-500">
            200 caractères maximum. Le texte défile horizontalement.
          </p>
        </div>

        <div>
          <label
            htmlFor="url"
            className="mb-1 block text-sm font-medium text-gray-300"
          >
            Lien du direct{" "}
            <span className="text-gray-500">(facultatif)</span>
          </label>
          <input
            id="url"
            name="url"
            type="url"
            placeholder="https://www.youtube.com/watch?v=…"
            defaultValue={banner.url}
            className={INPUT}
          />
          <p className="mt-1 text-xs text-gray-500">
            Affiche le bouton « Regarder → » à droite du bandeau.
          </p>
        </div>

        <button
          type="submit"
          className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
        >
          Enregistrer le bandeau
        </button>
      </form>

      <div className="mt-8 overflow-hidden rounded-2xl border border-gray-800">
        <p className="border-b border-gray-800 bg-[#111112] px-5 py-3 text-xs font-bold uppercase tracking-widest text-gray-500">
          Aperçu
        </p>
        {banner.enabled ? (
          <div className="flex items-center gap-3 bg-[#E84818] px-4 py-2 text-white">
            <span className="flex shrink-0 items-center gap-2 rounded-sm bg-white px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#E84818]">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#E84818]" />
              En direct
            </span>
            <span className="truncate text-sm font-medium">
              {banner.message}
            </span>
          </div>
        ) : (
          <p className="bg-[#0B0B0C] px-5 py-4 text-sm text-gray-500">
            Bandeau désactivé — rien ne s&apos;affiche sur le site.
          </p>
        )}
      </div>

      <form
        action="/api/admin/settings"
        method="post"
        encType="multipart/form-data"
        className="mt-12 space-y-6 rounded-2xl border border-gray-800 bg-[#111112] p-6 md:p-8"
      >
        <input type="hidden" name="formType" value="site" />

        <div>
          <h2 className="text-lg font-bold text-white">
            Application & réseaux sociaux
          </h2>
          <p className="mt-1 text-sm text-gray-400">
            Ces liens alimentent la page publique{" "}
            <span className="text-gray-300">/link</span> (Le QG). Le texte et
            l&apos;icône servent à la bannière d&apos;installation de la PWA.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {[
            { name: "youtube", label: "YouTube", value: site.socials.youtube },
            { name: "tiktok", label: "TikTok", value: site.socials.tiktok },
            {
              name: "instagram",
              label: "Instagram",
              value: site.socials.instagram,
            },
            {
              name: "facebook",
              label: "Facebook",
              value: site.socials.facebook,
            },
          ].map((social) => (
            <div key={social.name}>
              <label
                htmlFor={`social-${social.name}`}
                className="mb-1 block text-sm font-medium text-gray-300"
              >
                {social.label}
              </label>
              <input
                id={`social-${social.name}`}
                name={social.name}
                type="url"
                defaultValue={social.value}
                className={INPUT}
              />
            </div>
          ))}
        </div>

        <div>
          <label
            htmlFor="social-whatsapp"
            className="mb-1 block text-sm font-medium text-gray-300"
          >
            WhatsApp
          </label>
          <input
            id="social-whatsapp"
            name="whatsapp"
            type="url"
            defaultValue={site.socials.whatsapp}
            placeholder="https://wa.me/22370000000"
            className={INPUT}
          />
          <p className="mt-1 text-xs text-gray-500">
            Lien du canal / bouton WhatsApp affiché sur /link et /contact.
          </p>
        </div>

        <div>
          <label
            htmlFor="ai-whatsapp"
            className="mb-1 block text-sm font-medium text-gray-300"
          >
            WhatsApp dédié à Vérif{" "}
            <span className="text-gray-500">(facultatif)</span>
          </label>
          <input
            id="ai-whatsapp"
            name="aiWhatsapp"
            type="url"
            defaultValue={site.aiWhatsapp}
            placeholder="https://wa.me/223… (numéro du bot)"
            className={INPUT}
          />
          <p className="mt-1 text-xs text-gray-500">
            Affiché sur /verification. Laisser vide pour utiliser le WhatsApp
            général ci-dessus.
          </p>
        </div>

        <hr className="border-gray-800" />

        <div>
          <label
            htmlFor="pwa-title"
            className="mb-1 block text-sm font-medium text-gray-300"
          >
            Titre de la bannière d&apos;installation
          </label>
          <input
            id="pwa-title"
            name="pwaTitle"
            maxLength={80}
            defaultValue={site.pwa.title}
            className={INPUT}
          />
        </div>

        <div>
          <label
            htmlFor="pwa-text"
            className="mb-1 block text-sm font-medium text-gray-300"
          >
            Texte de la bannière
          </label>
          <textarea
            id="pwa-text"
            name="pwaText"
            rows={2}
            maxLength={160}
            defaultValue={site.pwa.text}
            className={INPUT}
          />
        </div>

        <div>
          <p className="mb-2 block text-sm font-medium text-gray-300">
            Icône de l&apos;application
          </p>
          <div className="flex flex-wrap items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={site.pwa.iconUrl || "/icon.png"}
              alt="Icône actuelle"
              className="h-16 w-16 rounded-2xl border border-gray-800 bg-[#0B0B0C] object-contain p-1"
            />
            <input
              id="pwa-icon"
              name="pwaIcon"
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              className="block w-full max-w-sm text-sm text-gray-400 file:mr-4 file:rounded-full file:border-0 file:bg-[#1A1A1A] file:px-4 file:py-2 file:text-sm file:font-bold file:text-white hover:file:bg-[#262626]"
            />
          </div>
          <p className="mt-2 text-xs text-gray-500">
            Image carrée recommandée (512 × 512), 5 Mo maximum. Sans nouvel
            envoi, l&apos;icône actuelle est conservée.
          </p>
        </div>

        <button
          type="submit"
          className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
        >
          Enregistrer l&apos;application
        </button>
      </form>
    </div>
  );
}
