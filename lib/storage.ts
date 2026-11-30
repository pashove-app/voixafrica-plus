import { randomUUID } from "node:crypto";

const BUCKET = "media";
const MAX_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export class UploadError extends Error {}

function storageConfig() {
  const url = process.env["SUPABASE_URL"];
  const key = process.env["SUPABASE_SERVICE_ROLE_KEY"];
  if (!url || !key) {
    throw new UploadError(
      "Stockage non configuré : SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis.",
    );
  }
  return { url, key };
}

/**
 * Envoie une image dans le bucket public `media` et renvoie son URL publique.
 * Les fichiers sont rangés par dossier/année/mois et renommés en UUID.
 */
export async function uploadImage(
  file: File,
  folder = "articles",
): Promise<string> {
  const { url, key } = storageConfig();

  if (!ALLOWED_TYPES.has(file.type)) {
    throw new UploadError(
      "Format non pris en charge. Utilisez une image JPEG, PNG, WebP ou AVIF.",
    );
  }
  if (file.size === 0) {
    throw new UploadError("Le fichier image est vide.");
  }
  if (file.size > MAX_BYTES) {
    throw new UploadError("Image trop lourde : 5 Mo maximum.");
  }

  const extension = file.type.split("/")[1].replace("jpeg", "jpg");
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const path = `${folder}/${now.getFullYear()}/${month}/${randomUUID()}.${extension}`;

  const body = Buffer.from(await file.arrayBuffer());

  const response = await fetch(
    `${url}/storage/v1/object/${BUCKET}/${path}`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key}`,
        apikey: key,
        "Content-Type": file.type,
        "x-upsert": "false",
      },
      body,
    },
  );

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new UploadError(
      `Échec de l'envoi (${response.status}). ${detail.slice(0, 180)}`,
    );
  }

  return `${url}/storage/v1/object/public/${BUCKET}/${path}`;
}

export function uploadArticleImage(file: File): Promise<string> {
  return uploadImage(file, "articles");
}

export function uploadPwaIcon(file: File): Promise<string> {
  return uploadImage(file, "pwa");
}

export function uploadAdImage(file: File): Promise<string> {
  return uploadImage(file, "ads");
}

/** Supprime un objet du bucket à partir de son URL publique. */
export async function deleteUploadedImage(publicUrl: string): Promise<void> {
  const { url, key } = storageConfig();
  const marker = `/storage/v1/object/public/${BUCKET}/`;
  const index = publicUrl.indexOf(marker);
  if (index === -1) return;

  const path = publicUrl.slice(index + marker.length);
  await fetch(`${url}/storage/v1/object/${BUCKET}/${path}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${key}`, apikey: key },
  });
}
