import { HOF_DOMAINS } from "@/lib/site-content";
import RichTextEditor from "@/components/admin/rich-text-editor";

const INPUT =
  "w-full rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-3 text-white outline-none transition-colors focus:border-[#F2A007]";

export interface AdminRecord {
  id: string;
  name: string;
  slug: string;
  country: string;
  domain: string;
  recordValue: string;
  recordTitle: string;
  description: string;
  sourceUrl: string;
  numero: number;
  imageUrl?: string | null;
}

const DOMAINS = HOF_DOMAINS.filter((domain) => domain !== "Tous");

export default function RecordForm({ record }: { record?: AdminRecord }) {
  const isEdit = Boolean(record);

  return (
    <form
      action="/api/admin/hall-of-fame"
      method="post"
      encType="multipart/form-data"
      className="mt-8 space-y-5 rounded-2xl border border-gray-800 bg-[#111112] p-6 md:p-8"
    >
      <input type="hidden" name="action" value={isEdit ? "update" : "create"} />
      {record && <input type="hidden" name="id" value={record.id} />}

      <div className="grid gap-5 md:grid-cols-[1fr_120px]">
        <div>
          <label htmlFor="hof-name" className="mb-1 block text-sm text-gray-300">
            Nom <span className="text-[#E84818]">*</span>
          </label>
          <input
            id="hof-name"
            name="name"
            required
            minLength={2}
            maxLength={160}
            defaultValue={record?.name}
            className={INPUT}
          />
        </div>
        <div>
          <label htmlFor="hof-numero" className="mb-1 block text-sm text-gray-300">
            Numéro
          </label>
          <input
            id="hof-numero"
            name="numero"
            type="number"
            min={0}
            max={999}
            defaultValue={record?.numero ?? 0}
            className={INPUT}
          />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <div>
          <label htmlFor="hof-country" className="mb-1 block text-sm text-gray-300">
            Pays <span className="text-[#E84818]">*</span>
          </label>
          <input
            id="hof-country"
            name="country"
            required
            maxLength={80}
            defaultValue={record?.country}
            className={INPUT}
          />
        </div>
        <div>
          <label htmlFor="hof-domain" className="mb-1 block text-sm text-gray-300">
            Domaine <span className="text-[#E84818]">*</span>
          </label>
          <select
            id="hof-domain"
            name="domain"
            required
            defaultValue={record?.domain ?? DOMAINS[0]}
            className={INPUT}
          >
            {DOMAINS.map((domain) => (
              <option key={domain} value={domain}>
                {domain}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="hof-slug" className="mb-1 block text-sm text-gray-300">
            Slug
          </label>
          <input
            id="hof-slug"
            name="slug"
            maxLength={90}
            defaultValue={record?.slug}
            placeholder="généré depuis le nom"
            className={INPUT}
          />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div>
          <label htmlFor="hof-title" className="mb-1 block text-sm text-gray-300">
            Titre du record <span className="text-[#E84818]">*</span>
          </label>
          <input
            id="hof-title"
            name="recordTitle"
            required
            maxLength={200}
            defaultValue={record?.recordTitle}
            className={INPUT}
          />
        </div>
        <div>
          <label htmlFor="hof-value" className="mb-1 block text-sm text-gray-300">
            Chiffre clé <span className="text-[#E84818]">*</span>
          </label>
          <input
            id="hof-value"
            name="recordValue"
            required
            maxLength={100}
            defaultValue={record?.recordValue}
            placeholder="ex. 2 h 00 min 35 s"
            className={INPUT}
          />
        </div>
      </div>

      <div>
        <p className="mb-1 block text-sm text-gray-300">
          Portrait de la personnalité
        </p>
        {record?.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={record.imageUrl}
            alt=""
            className="mb-3 h-32 w-32 rounded-2xl border border-gray-800 object-cover"
          />
        )}
        <input
          id="hof-image-url"
          name="imageUrl"
          type="url"
          placeholder="https://… (facultatif)"
          defaultValue={record?.imageUrl ?? ""}
          className={INPUT}
        />
        <div className="mt-3">
          <input
            id="hof-image"
            name="image"
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="block w-full max-w-sm text-sm text-gray-400 file:mr-4 file:rounded-full file:border-0 file:bg-[#1A1A1A] file:px-4 file:py-2 file:text-sm file:font-bold file:text-white hover:file:bg-[#262626]"
          />
          <p className="mt-1 text-xs text-gray-500">
            JPEG, PNG, WebP ou AVIF — 5 Mo maximum. En édition, laisser vide
            conserve le portrait actuel.
          </p>
        </div>
      </div>

      <div>
        <p className="mb-1 block text-sm text-gray-300">
          Description <span className="text-[#E84818]">*</span>
        </p>
        <RichTextEditor
          name="description"
          defaultValue={record?.description ?? ""}
          placeholder="Racontez le parcours, le record et son importance…"
          ariaLabel="Description de la fiche Hall of Fame"
        />
      </div>

      <div>
        <label htmlFor="hof-source" className="mb-1 block text-sm text-gray-300">
          URL de la source officielle <span className="text-[#E84818]">*</span>
        </label>
        <input
          id="hof-source"
          name="sourceUrl"
          type="url"
          required
          placeholder="https://…"
          defaultValue={record?.sourceUrl}
          className={INPUT}
        />
        <p className="mt-1 text-xs text-gray-500">
          Champ obligatoire : chaque record doit être vérifiable.
        </p>
      </div>

      <button
        type="submit"
        className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-[#C93B12]"
      >
        {isEdit ? "Enregistrer les modifications" : "Créer la fiche"}
      </button>
    </form>
  );
}
