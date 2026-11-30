import {
  TtsError,
  TtsUnconfiguredError,
  synthesizeSpeech,
  ttsConfigured,
  type TtsLanguage,
} from "@/lib/tts";
import { FactCheckRateLimitError, assertRateLimit } from "@/lib/factcheck";
import { LOCAL_LANGUAGES_ENABLED } from "@/lib/features";

export const maxDuration = 60;

function isTtsLanguage(value: unknown): value is TtsLanguage {
  return value === "bm" || value === "wo";
}

export async function GET() {
  return Response.json({
    bm: ttsConfigured("bm"),
    wo: ttsConfigured("wo"),
  });
}

export async function POST(request: Request) {
  let body: { text?: unknown; language?: unknown };
  try {
    body = (await request.json()) as { text?: unknown; language?: unknown };
  } catch {
    return Response.json({ error: "Requête invalide." }, { status: 400 });
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  const language = isTtsLanguage(body.language) ? body.language : null;

  if (!LOCAL_LANGUAGES_ENABLED) {
    return Response.json(
      {
        error:
          "Les voix bambara et wolof sont temporairement désactivées. Elles reviendront après validation par des locuteurs natifs.",
        code: "language-disabled",
      },
      { status: 403 },
    );
  }

  if (!language || text.length < 2 || text.length > 4000) {
    return Response.json(
      { error: "Texte ou langue invalide." },
      { status: 400 },
    );
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    request.headers.get("x-real-ip") ??
    "local";

  try {
    assertRateLimit(`tts:${ip}`);
  } catch (error) {
    if (error instanceof FactCheckRateLimitError) {
      return Response.json({ error: error.message }, { status: 429 });
    }
    throw error;
  }

  try {
    const result = await synthesizeSpeech(text, language);
    return new Response(new Uint8Array(result.audio), {
      headers: {
        "Content-Type": result.contentType,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    if (error instanceof TtsUnconfiguredError) {
      return Response.json(
        {
          error:
            language === "bm"
              ? "La voix bambara n'est pas activée. Lancez le service gratuit auto-hébergé (dossier tts-service) puis définissez TTS_BAMBARA_URL."
              : "La voix wolof n'est pas activée. Lancez le service gratuit auto-hébergé (dossier tts-service) puis définissez TTS_WOLOF_URL.",
          code: "config",
        },
        { status: 501 },
      );
    }
    if (error instanceof TtsError) {
      return Response.json({ error: error.message }, { status: 502 });
    }
    console.error("[tts] erreur inattendue :", error);
    return Response.json(
      { error: "Synthèse vocale impossible pour le moment." },
      { status: 500 },
    );
  }
}
