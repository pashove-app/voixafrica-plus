"use client";

import { ImagePlus } from "lucide-react";
import { useState } from "react";

/** Sélecteur d'image avec aperçu, envoyé avec le formulaire d'article. */
export default function ImagePicker({
  name = "image",
  initialUrl = null,
}: {
  name?: string;
  initialUrl?: string | null;
}) {
  const [preview, setPreview] = useState<string | null>(initialUrl);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <div>
      <label
        htmlFor={name}
        className="mb-1 block text-sm font-medium text-gray-300"
      >
        Image à la une
      </label>

      <label
        htmlFor={name}
        className="mt-1 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-gray-700 bg-[#0B0B0C] px-4 py-6 text-center transition-colors hover:border-[#F2A007]"
      >
        {preview ? (
          <img
            src={preview}
            alt="Aperçu de l'image à la une"
            className="h-44 w-full rounded-lg object-cover"
          />
        ) : (
          <>
            <ImagePlus size={28} className="text-gray-500" />
            <span className="mt-2 text-sm text-gray-400">
              Choisir une image — JPEG, PNG, WebP ou AVIF (5 Mo max)
            </span>
          </>
        )}
        {fileName ? (
          <span className="mt-2 text-xs font-medium text-[#F2A007]">
            {fileName}
          </span>
        ) : preview ? (
          <span className="mt-2 text-xs text-gray-500">
            Cliquer pour remplacer l&apos;image
          </span>
        ) : null}
      </label>

      <input
        id={name}
        name={name}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        className="sr-only"
        onChange={(event) => {
          const file = event.target.files?.[0];
          setError(null);

          if (!file) {
            setPreview(null);
            setFileName(null);
            return;
          }

          if (file.size > 5 * 1024 * 1024) {
            setError("Cette image dépasse 5 Mo.");
            event.target.value = "";
            setPreview(null);
            setFileName(null);
            return;
          }

          setFileName(file.name);
          setPreview(URL.createObjectURL(file));
        }}
      />

      <p className="mt-1 text-xs text-gray-500">
        L&apos;image est envoyée dans Supabase Storage et optimisée à la
        diffusion.
      </p>
      {error && <p className="mt-1 text-xs text-[#E84818]">{error}</p>}
    </div>
  );
}
