import { AD_PLACEMENTS, type AdCampaign } from "@/lib/ads";

const INPUT =
  "w-full rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]";

const ERROR_MESSAGES: Record<string, string> = {
  champs: "Renseignez le nom et un emplacement valide.",
  lien: "Le lien de destination doit commencer par http:// ou https://.",
  image:
    "Ajoutez un visuel valide (JPEG, PNG, WebP ou AVIF, 5 Mo maximum) ou une URL d'image.",
  dates: "Les dates de diffusion sont invalides ou la fin précède le début.",
};

export default function AdForm({
  campaign,
  error,
}: {
  campaign?: AdCampaign;
  error?: string;
}) {
  const isEdit = Boolean(campaign);

  return (
    <form
      action="/api/admin/ads"
      method="post"
      encType="multipart/form-data"
      className="mt-8 space-y-5 rounded-2xl border border-gray-800 bg-[#111112] p-6 md:p-8"
    >
      <input type="hidden" name="action" value={isEdit ? "update" : "create"} />
      {campaign && <input type="hidden" name="id" value={campaign.id} />}

      {error && (
        <p className="rounded-xl border border-[#E84818]/40 bg-[#E84818]/10 px-4 py-3 text-sm text-[#E84818]">
          {ERROR_MESSAGES[error] ?? "Enregistrement impossible."}
        </p>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label
            htmlFor="ad-name"
            className="mb-1 block text-sm text-gray-300"
          >
            Nom de la campagne <span className="text-[#E84818]">*</span>
          </label>
          <input
            id="ad-name"
            name="name"
            required
            maxLength={120}
            defaultValue={campaign?.name}
            placeholder="Marque — Promo decembre"
            className={INPUT}
          />
        </div>
        <div>
          <label
            htmlFor="ad-placement"
            className="mb-1 block text-sm text-gray-300"
          >
            Emplacement
          </label>
          <select
            id="ad-placement"
            name="placement"
            defaultValue={campaign?.placement ?? AD_PLACEMENTS[0].value}
            className={INPUT}
          >
            {AD_PLACEMENTS.map((placement) => (
              <option key={placement.value} value={placement.value}>
                {placement.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label
          htmlFor="ad-target"
          className="mb-1 block text-sm text-gray-300"
        >
          Lien de destination <span className="text-[#E84818]">*</span>
        </label>
        <input
          id="ad-target"
          name="targetUrl"
          type="url"
          required
          defaultValue={campaign?.targetUrl}
          placeholder="https://…"
          className={INPUT}
        />
      </div>

      <div>
        <label
          htmlFor="ad-image-url"
          className="mb-1 block text-sm text-gray-300"
        >
          Visuel (URL){" "}
          <span className="text-gray-500">(ou envoi ci-dessous)</span>
        </label>
        <input
          id="ad-image-url"
          name="imageUrl"
          type="url"
          defaultValue={campaign?.imageUrl}
          placeholder="https://…"
          className={INPUT}
        />
      </div>

      <div>
        <p className="mb-2 block text-sm text-gray-300">
          Envoyer un visuel {!isEdit && <span className="text-[#E84818]">*</span>}
        </p>
        {campaign?.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={campaign.imageUrl}
            alt=""
            className="mb-3 max-h-32 rounded-xl border border-gray-800 object-cover"
          />
        )}
        <input
          id="ad-image"
          name="image"
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="block w-full max-w-sm text-sm text-gray-400 file:mr-4 file:rounded-full file:border-0 file:bg-[#1A1A1A] file:px-4 file:py-2 file:text-sm file:font-bold file:text-white hover:file:bg-[#262626]"
        />
        <p className="mt-1 text-xs text-gray-500">
          JPEG, PNG, WebP ou AVIF — 5 Mo maximum. En édition, laisser vide
          conserve le visuel actuel.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label
            htmlFor="ad-start"
            className="mb-1 block text-sm text-gray-300"
          >
            Début de diffusion{" "}
            <span className="text-gray-500">(facultatif)</span>
          </label>
          <input
            id="ad-start"
            name="startsAt"
            type="date"
            defaultValue={campaign?.startsAt ?? ""}
            className={INPUT}
          />
        </div>
        <div>
          <label
            htmlFor="ad-end"
            className="mb-1 block text-sm text-gray-300"
          >
            Fin de diffusion{" "}
            <span className="text-gray-500">(facultatif)</span>
          </label>
          <input
            id="ad-end"
            name="endsAt"
            type="date"
            defaultValue={campaign?.endsAt ?? ""}
            className={INPUT}
          />
        </div>
      </div>

      <label className="flex items-center gap-3">
        <input
          type="checkbox"
          name="active"
          defaultChecked={campaign ? campaign.active : true}
          className="h-5 w-5 accent-[#E84818]"
        />
        <span className="text-sm text-gray-300">
          Campagne active (diffusée si dans la période)
        </span>
      </label>

      <button
        type="submit"
        className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white hover:bg-[#C93B12]"
      >
        {isEdit ? "Enregistrer la campagne" : "Créer la campagne"}
      </button>
    </form>
  );
}
