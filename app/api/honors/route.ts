import { db } from "@/lib/db";
import { HONORS_CATEGORIES } from "@/lib/site-content";

export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Requête invalide" }, { status: 400 });
  }

  if (typeof body.website === "string" && body.website.length > 0) {
    return Response.json({ ok: true }, { status: 201 });
  }

  const nomineeName =
    typeof body.nomineeName === "string" ? body.nomineeName.trim() : "";
  const category = typeof body.category === "string" ? body.category : "";
  const justification =
    typeof body.justification === "string" ? body.justification.trim() : "";
  const country = typeof body.country === "string" ? body.country.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";

  if (nomineeName.length < 2 || nomineeName.length > 160) {
    return Response.json({ error: "Le nom est invalide." }, { status: 400 });
  }
  if (!HONORS_CATEGORIES.includes(category)) {
    return Response.json({ error: "Catégorie inconnue." }, { status: 400 });
  }
  if (justification.length < 20 || justification.length > 600) {
    return Response.json(
      { error: "La justification doit contenir entre 20 et 600 caractères." },
      { status: 400 },
    );
  }
  if (email.length > 0 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return Response.json({ error: "L'adresse email est invalide." }, { status: 400 });
  }

  await db.orm.public.HonorsSubmission.create({
    nomineeName,
    category,
    justification,
    country: country.length > 0 ? country : null,
    email: email.length > 0 ? email : null,
    status: "SUBMITTED",
  });

  return Response.json({ ok: true }, { status: 201 });
}
