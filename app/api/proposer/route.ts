import { db } from "@/lib/db";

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

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description =
    typeof body.description === "string" ? body.description.trim() : "";
  const country = typeof body.country === "string" ? body.country.trim() : "";
  const sourceUrl =
    typeof body.sourceUrl === "string" ? body.sourceUrl.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";

  if (title.length < 5 || title.length > 160) {
    return Response.json(
      { error: "Le titre doit contenir entre 5 et 160 caractères." },
      { status: 400 },
    );
  }
  if (description.length < 20 || description.length > 2000) {
    return Response.json(
      { error: "La description doit contenir entre 20 et 2000 caractères." },
      { status: 400 },
    );
  }
  if (sourceUrl.length > 0 && !/^https?:\/\/\S+$/i.test(sourceUrl)) {
    return Response.json({ error: "Le lien source est invalide." }, { status: 400 });
  }
  if (email.length > 0 && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return Response.json({ error: "L'adresse email est invalide." }, { status: 400 });
  }

  await db.orm.public.SubjectProposal.create({
    title,
    description,
    country: country.length > 0 ? country : null,
    sourceUrl: sourceUrl.length > 0 ? sourceUrl : null,
    email: email.length > 0 ? email : null,
    status: "NEW",
  });

  return Response.json({ ok: true }, { status: 201 });
}
