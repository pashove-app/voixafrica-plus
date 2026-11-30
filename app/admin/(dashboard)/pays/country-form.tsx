import RichTextEditor from "@/components/admin/rich-text-editor";

export interface AdminCountry {
  id: string;
  name: string;
  slug: string;
  region: string;
  description: string;
}

export default function CountryForm({ country }: { country: AdminCountry }) {
  return (
    <form
      action="/api/admin/countries"
      method="post"
      className="mt-8 space-y-5 rounded-2xl border border-gray-800 bg-[#111112] p-6 md:p-8"
    >
      <input type="hidden" name="id" value={country.id} />

      <div className="grid gap-5 md:grid-cols-3">
        <div className="md:col-span-2">
          <p className="mb-1 block text-sm text-gray-300">Pays</p>
          <p className="rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-3 text-white">
            {country.name}
          </p>
        </div>
        <div>
          <p className="mb-1 block text-sm text-gray-300">Région</p>
          <p className="rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-3 text-gray-300">
            {country.region}
          </p>
        </div>
      </div>

      <div>
        <p className="mb-1 block text-sm text-gray-300">
          Description <span className="text-[#E84818]">*</span>
        </p>
        <RichTextEditor
          name="description"
          defaultValue={country.description}
          placeholder="Décrivez la présence éditoriale de ce pays…"
          ariaLabel={`Description de ${country.name}`}
        />
      </div>

      <button
        type="submit"
        className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white hover:bg-[#C93B12]"
      >
        Enregistrer la description
      </button>
    </form>
  );
}
