import { getSessionUser } from "@/lib/auth";
import { UploadError, uploadArticleImage } from "@/lib/storage";

export const maxDuration = 30;

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "EDITOR")) {
    return Response.json({ error: "Non autorisé" }, { status: 401 });
  }

  const form = await request.formData();
  const entry = form.get("file");

  if (!entry || typeof entry === "string") {
    return Response.json({ error: "Aucun fichier reçu" }, { status: 400 });
  }

  try {
    const url = await uploadArticleImage(entry as File);
    return Response.json({ url });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof UploadError
            ? error.message
            : "Envoi impossible. Réessayez.",
      },
      { status: 400 },
    );
  }
}
