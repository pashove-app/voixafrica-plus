import type { FeatureBlock, HomeContent } from "@/lib/home-content";

const INPUT =
  "w-full rounded-xl border border-gray-800 bg-[#0B0B0C] px-4 py-2.5 text-white outline-none transition-colors focus:border-[#F2A007]";
const LABEL = "mb-1 block text-xs font-medium text-gray-400";

function ImageField({
  label,
  urlName,
  fileName,
  current,
}: {
  label: string;
  urlName: string;
  fileName: string;
  current: string;
}) {
  return (
    <div>
      <p className={LABEL}>{label}</p>
      <div className="flex gap-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current}
          alt=""
          className="h-24 w-36 shrink-0 rounded-xl border border-gray-800 object-cover"
        />
        <div className="min-w-0 flex-1 space-y-2">
          <input
            name={urlName}
            type="url"
            defaultValue={current}
            placeholder="https://…"
            className={INPUT}
          />
          <input
            name={fileName}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="block w-full text-xs text-gray-400 file:mr-3 file:rounded-full file:border-0 file:bg-[#1A1A1A] file:px-3 file:py-1.5 file:text-xs file:font-bold file:text-white hover:file:bg-[#262626]"
          />
        </div>
      </div>
    </div>
  );
}

function FeatureFields({
  prefix,
  title,
  block,
}: {
  prefix: "hall" | "pashove";
  title: string;
  block: FeatureBlock;
}) {
  return (
    <fieldset className="space-y-4 rounded-2xl border border-gray-800 bg-[#111112] p-5">
      <legend className="px-2 text-sm font-bold text-white">{title}</legend>
      <ImageField
        label="Image de fond"
        urlName={`${prefix}ImageUrl`}
        fileName={`${prefix}Image`}
        current={block.image}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <div>
          <label className={LABEL} htmlFor={`${prefix}-href`}>
            Lien du bouton
          </label>
          <input
            id={`${prefix}-href`}
            name={`${prefix}Href`}
            defaultValue={block.href}
            className={INPUT}
          />
        </div>
        <div>
          <label className={LABEL} htmlFor={`${prefix}-subtitle-fr`}>
            Surtitre FR
          </label>
          <input
            id={`${prefix}-subtitle-fr`}
            name={`${prefix}SubtitleFr`}
            defaultValue={block.subtitleFr}
            className={INPUT}
          />
        </div>
        <div>
          <label className={LABEL} htmlFor={`${prefix}-title-fr`}>
            Titre FR
          </label>
          <input
            id={`${prefix}-title-fr`}
            name={`${prefix}TitleFr`}
            defaultValue={block.titleFr}
            className={INPUT}
          />
        </div>
        <div>
          <label className={LABEL} htmlFor={`${prefix}-subtitle-en`}>
            Surtitre EN
          </label>
          <input
            id={`${prefix}-subtitle-en`}
            name={`${prefix}SubtitleEn`}
            defaultValue={block.subtitleEn}
            className={INPUT}
          />
        </div>
        <div>
          <label className={LABEL} htmlFor={`${prefix}-title-en`}>
            Titre EN
          </label>
          <input
            id={`${prefix}-title-en`}
            name={`${prefix}TitleEn`}
            defaultValue={block.titleEn}
            className={INPUT}
          />
        </div>
        <div>
          <label className={LABEL} htmlFor={`${prefix}-desc-fr`}>
            Description FR
          </label>
          <textarea
            id={`${prefix}-desc-fr`}
            name={`${prefix}DescriptionFr`}
            rows={3}
            defaultValue={block.descriptionFr}
            className={INPUT}
          />
        </div>
        <div>
          <label className={LABEL} htmlFor={`${prefix}-desc-en`}>
            Description EN
          </label>
          <textarea
            id={`${prefix}-desc-en`}
            name={`${prefix}DescriptionEn`}
            rows={3}
            defaultValue={block.descriptionEn}
            className={INPUT}
          />
        </div>
      </div>
    </fieldset>
  );
}

export default function HomeForm({ content }: { content: HomeContent }) {
  return (
    <form
      action="/api/admin/home"
      method="post"
      encType="multipart/form-data"
      className="mt-8 space-y-8"
    >
      <div className="rounded-2xl border border-[#F2A007]/30 bg-[#F2A007]/10 p-5 text-sm text-[#F2C15A]">
        La une de l&apos;accueil est maintenant composée de trois articles.
        Choisissez-les dans <a href="/admin/une" className="font-bold underline">À la une</a>.
        Les réglages ci-dessous concernent uniquement les blocs Hall of Fame et
        Pashove.
      </div>

      <FeatureFields
        prefix="hall"
        title="Bloc Hall of Fame"
        block={content.hall}
      />
      <FeatureFields
        prefix="pashove"
        title="Bloc Pashove"
        block={content.pashove}
      />

      <button
        type="submit"
        className="rounded-full bg-[#E84818] px-6 py-3 text-sm font-bold text-white hover:bg-[#C93B12]"
      >
        Enregistrer la page d&apos;accueil
      </button>
    </form>
  );
}
