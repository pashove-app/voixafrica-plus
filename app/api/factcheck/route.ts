import {
  FactCheckConfigError,
  FactCheckError,
  FactCheckRateLimitError,
  LANGUAGES,
  assertRateLimit,
  factCheck,
  type SupportedLanguage,
} from "@/lib/factcheck";
import { LOCAL_LANGUAGES_ENABLED } from "@/lib/features";

// La recherche web + la rédaction peuvent dépasser la limite par défaut.
export const maxDuration = 60;

function isLanguage(value: unknown): value is SupportedLanguage {
  return LANGUAGES.some((language) => language.code === value);
}

export async function POST(request: Request) {
  let body: { question?: unknown; language?: unknown };
  try {
    body = (await request.json()) as { question?: unknown; language?: unknown };
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }

  const question =
    typeof body.question === "string" ? body.question.trim() : "";
  const language: SupportedLanguage = isLanguage(body.language)
    ? body.language
    : "fr";

  if (
    !LOCAL_LANGUAGES_ENABLED &&
    (language === "bm" || language === "wo")
  ) {
    return Response.json(
      {
        error:
          "Le bambara et le wolof sont temporairement indisponibles. L'assistant répond en français et en anglais.",
        code: "language-disabled",
      },
      { status: 400 },
    );
  }

  if (question.length < 4 || question.length > 1000) {
    return Response.json(
      { error: "Posez une question entre 4 et 1000 caractères." },
      { status: 400 },
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "local";

  try {
    assertRateLimit(ip);
  } catch (error) {
    if (error instanceof FactCheckRateLimitError) {
      return Response.json({ error: error.message }, { status: 429 });
    }
    throw error;
  }

  try {
    const result = await factCheck(question, language);
    return Response.json(result);
  } catch (error) {
    if (error instanceof FactCheckConfigError) {
      return Response.json(
        {
          error:
            "L'assistant de vérification n'est pas encore activé. Ajoutez ANTHROPIC_API_KEY dans le fichier .env puis redémarrez le serveur.",
          code: "config",
        },
        { status: 503 },
      );
    }
    if (error instanceof FactCheckRateLimitError) {
      return Response.json({ error: error.message }, { status: 429 });
    }
    if (error instanceof FactCheckError) {
      return Response.json({ error: error.message }, { status: 502 });
    }
    console.error("[factcheck] erreur inattendue :", error);
    return Response.json(
      { error: "Vérification impossible pour le moment." },
      { status: 500 },
    );
  }
}
