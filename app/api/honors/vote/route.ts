import { createHash } from "node:crypto";
import { db } from "@/lib/db";
import { getHonorsPhase } from "@/lib/settings";

export async function POST(request: Request) {
  const phase = await getHonorsPhase();
  if (phase !== "voting") {
    return Response.json(
      { error: "Le vote n'est pas ouvert pour le moment." },
      { status: 403 },
    );
  }

  let body: { submissionId?: unknown };
  try {
    body = (await request.json()) as { submissionId?: unknown };
  } catch {
    return Response.json({ error: "Requête invalide" }, { status: 400 });
  }

  const submissionId =
    typeof body.submissionId === "string" ? body.submissionId : "";
  if (!submissionId) {
    return Response.json({ error: "Nommé manquant" }, { status: 400 });
  }

  const submission = await db.orm.public.HonorsSubmission.where({
    id: submissionId,
  }).first();

  if (!submission || submission.status !== "NOMINEE") {
    return Response.json({ error: "Nommé introuvable" }, { status: 404 });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "local";
  const userAgent = request.headers.get("user-agent") ?? "";
  const fingerprint = createHash("sha256")
    .update(`${ip}|${userAgent}`)
    .digest("hex");

  const existing = await db.orm.public.HonorsVote.where({
    category: submission.category,
    fingerprint,
  }).first();

  if (existing) {
    return Response.json(
      { error: "Vous avez déjà voté dans cette catégorie." },
      { status: 409 },
    );
  }

  try {
    await db.orm.public.HonorsVote.create({
      submissionId: submission.id,
      category: submission.category,
      fingerprint,
    });
  } catch {
    return Response.json(
      { error: "Votre vote a déjà été enregistré." },
      { status: 409 },
    );
  }

  return Response.json({ ok: true }, { status: 201 });
}
