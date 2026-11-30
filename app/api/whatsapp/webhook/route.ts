import { createHmac, timingSafeEqual } from "node:crypto";
import { after } from "next/server";
import {
  FactCheckConfigError,
  FactCheckError,
  FactCheckRateLimitError,
  assertRateLimit,
  factCheck,
} from "@/lib/factcheck";
import {
  detectLanguage,
  sendWhatsAppText,
  whatsappConfigured,
} from "@/lib/whatsapp";
import { LOCAL_LANGUAGES_ENABLED } from "@/lib/features";

export const maxDuration = 60;

interface WhatsAppMessage {
  from?: string;
  id?: string;
  type?: string;
  text?: { body?: string };
}

interface WhatsAppPayload {
  entry?: {
    changes?: {
      value?: {
        messages?: WhatsAppMessage[];
      };
    }[];
  }[];
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const mode = url.searchParams.get("hub.mode");
  const token = url.searchParams.get("hub.verify_token");
  const challenge = url.searchParams.get("hub.challenge");

  if (
    mode === "subscribe" &&
    token &&
    process.env["WHATSAPP_VERIFY_TOKEN"] &&
    token === process.env["WHATSAPP_VERIFY_TOKEN"]
  ) {
    return new Response(challenge ?? "", {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    });
  }

  return new Response("Vérification WhatsApp refusée.", { status: 403 });
}

function validSignature(rawBody: string, signature: string | null): boolean {
  const secret = process.env["WHATSAPP_APP_SECRET"];
  if (!secret) return true;
  if (!signature?.startsWith("sha256=")) return false;

  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  const received = signature.slice("sha256=".length);

  try {
    return timingSafeEqual(Buffer.from(expected), Buffer.from(received));
  } catch {
    return false;
  }
}

async function handleMessage(message: WhatsAppMessage) {
  const from = message.from;
  if (!from) return;

  if (message.type !== "text") {
    await sendWhatsAppText(
      from,
      "Pour le moment, Vérif répond aux questions écrites sur WhatsApp. Les notes vocales arrivent bientôt : écrivez votre question en français, anglais, bambara ou wolof.",
    ).catch(() => {});
    return;
  }

  const question = (message.text?.body ?? "").trim();
  if (question.length < 4) {
    await sendWhatsAppText(
      from,
      "Posez votre question ou l'information à vérifier en quelques mots (4 caractères minimum).",
    ).catch(() => {});
    return;
  }

  try {
    assertRateLimit(`wa:${from}`);
  } catch (error) {
    if (error instanceof FactCheckRateLimitError) {
      await sendWhatsAppText(
        from,
        "Trop de messages en peu de temps. Réessayez dans une minute.",
      ).catch(() => {});
      return;
    }
    throw error;
  }

  try {
    const detected = detectLanguage(question);
    const language =
      !LOCAL_LANGUAGES_ENABLED && (detected === "bm" || detected === "wo")
        ? "fr"
        : detected;
    const result = await factCheck(question, language);
    const sources = result.sources
      .slice(0, 5)
      .map((source) => `• ${source.title}\n${source.url}`)
      .join("\n");

    const body = sources
      ? `${result.answer}\n\nSources :\n${sources}\n\n— Vérif, VoixAfrica+`
      : `${result.answer}\n\n— Vérif, VoixAfrica+`;

    await sendWhatsAppText(from, body);
  } catch (error) {
    if (error instanceof FactCheckConfigError) {
      await sendWhatsAppText(
        from,
        "Le service Vérif n'est pas encore activé. La rédaction finalise sa configuration.",
      ).catch(() => {});
      return;
    }
    if (error instanceof FactCheckRateLimitError) {
      await sendWhatsAppText(
        from,
        "Le service est momentanément saturé. Réessayez dans quelques instants.",
      ).catch(() => {});
      return;
    }
    if (error instanceof FactCheckError) {
      await sendWhatsAppText(
        from,
        "Je n'ai pas pu vérifier cette information pour le moment. Réessayez plus tard.",
      ).catch(() => {});
      return;
    }
    console.error("[whatsapp] erreur inattendue :", error);
  }
}

export async function POST(request: Request) {
  if (!whatsappConfigured()) {
    return Response.json(
      { error: "WhatsApp Cloud API non configurée." },
      { status: 503 },
    );
  }

  const rawBody = await request.text();
  if (!validSignature(rawBody, request.headers.get("x-hub-signature-256"))) {
    return Response.json({ error: "Signature invalide." }, { status: 401 });
  }

  let payload: WhatsAppPayload;
  try {
    payload = JSON.parse(rawBody) as WhatsAppPayload;
  } catch {
    return Response.json({ error: "Payload invalide." }, { status: 400 });
  }

  const messages =
    payload.entry?.flatMap(
      (entry) =>
        entry.changes?.flatMap((change) => change.value?.messages ?? []) ?? [],
    ) ?? [];

  if (messages.length > 0) {
    after(async () => {
      for (const message of messages) {
        try {
          await handleMessage(message);
        } catch (error) {
          console.error("[whatsapp] échec du traitement :", error);
        }
      }
    });
  }

  return Response.json({ received: true });
}
