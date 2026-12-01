import { db } from "@/lib/db";
import { withDbRetry } from "@/lib/db-retry";
import { SITE_URL } from "@/lib/site";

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

  const rawKey = process.env["ANTHROPIC_API_KEY"]?.trim() ?? "";
  const cleanedKey = rawKey.replace(/^["']|["']$/g, "").trim();
  const anthropicKeyType = !cleanedKey
    ? "missing"
    : cleanedKey.includes("sk-ant-oat")
      ? "oauth-claude-code"
      : cleanedKey.startsWith("sk-ant-api")
        ? "api"
        : "unknown";

  const body = {
    ok: database,
    database,
    anthropic: Boolean(cleanedKey),
    anthropicKeyType,
    supabaseStorage: Boolean(
      process.env["SUPABASE_URL"] &&
        process.env["SUPABASE_SERVICE_ROLE_KEY"],
    ),
    site: SITE_URL,
    localLanguages:
      process.env["NEXT_PUBLIC_ENABLE_LOCAL_LANGUAGES"] === "true",
    checkedAt: new Date().toISOString(),
  };

  return Response.json(body, {
    status: database ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
