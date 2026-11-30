import { db } from "@/lib/db";
import { withDbRetry } from "@/lib/db-retry";

export const maxDuration = 15;

/** Vérification de déploiement : base de données et configuration clé. */
export async function GET() {
  let database = false;

  try {
    await withDbRetry(
      async () =>
        db.orm.public.Setting.where({ key: "__health__" }).first(),
      2,
    );
    database = true;
  } catch {
    database = false;
  }

  const body = {
    ok: database,
    database,
    anthropic: Boolean(process.env["ANTHROPIC_API_KEY"]),
    supabaseStorage: Boolean(
      process.env["SUPABASE_URL"] &&
        process.env["SUPABASE_SERVICE_ROLE_KEY"],
    ),
    site: process.env["NEXT_PUBLIC_SITE_URL"] ?? null,
    localLanguages:
      process.env["NEXT_PUBLIC_ENABLE_LOCAL_LANGUAGES"] === "true",
    checkedAt: new Date().toISOString(),
  };

  return Response.json(body, {
    status: database ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
