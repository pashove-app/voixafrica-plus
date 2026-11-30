import { db } from "@/lib/db";

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;

  let body: Record<string, unknown> | null = null;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return Response.json({ error: "Corps JSON invalide" }, { status: 400 });
  }

  // Piège à robots : le champ est masqué, un humain ne le remplit jamais.
  // On répond un succès factice pour ne pas guider le robot.
  if (typeof body.website === "string" && body.website.length > 0) {
    return Response.json({ ok: true }, { status: 201 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";

  if (name.length < 2 || name.length > 80) {
    return Response.json(
      { error: "Le nom doit contenir entre 2 et 80 caractères." },
      { status: 400 },
    );
  }

  if (content.length < 5 || content.length > 2000) {
    return Response.json(
      { error: "Le message doit contenir entre 5 et 2000 caractères." },
      { status: 400 },
    );
  }

  if (email.length > 0 && !EMAIL_PATTERN.test(email)) {
    return Response.json(
      { error: "Cette adresse email n'est pas valide." },
      { status: 400 },
    );
  }

  const article = await db.orm.public.Article.where({ slug })
    .select("id")
    .first();

  if (!article) {
    return Response.json({ error: "Article introuvable" }, { status: 404 });
  }

  await db.orm.public.Comment.create({
    articleId: article.id,
    authorName: name,
    authorEmail: email.length > 0 ? email : null,
    content,
    status: "PENDING",
  });

  return Response.json({ ok: true }, { status: 201 });
}
