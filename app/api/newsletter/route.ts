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

  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 160) {
    return Response.json({ error: "Adresse email invalide." }, { status: 400 });
  }

  const existing = await db.orm.public.NewsletterSubscriber.where({
    email,
  }).first();

  if (!existing) {
    await db.orm.public.NewsletterSubscriber.create({ email });
  }

  // Réponse identique si déjà inscrit : on n'expose pas la liste des abonnés.
  return Response.json({ ok: true }, { status: 201 });
}
