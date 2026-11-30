import type { SupportedLanguage } from "./factcheck";

const GRAPH_VERSION = "v21.0";

export function whatsappConfigured(): boolean {
  return Boolean(
    process.env["WHATSAPP_TOKEN"] &&
      process.env["WHATSAPP_PHONE_NUMBER_ID"] &&
      process.env["WHATSAPP_VERIFY_TOKEN"],
  );
}

/** Découpe un texte long en messages WhatsApp (limite 4096 caractères). */
export function splitWhatsAppText(text: string): string[] {
  const clean = text.trim();
  if (!clean) return [];
  if (clean.length <= 3800) return [clean];

  const chunks: string[] = [];
  let rest = clean;
  while (rest.length > 3800) {
    const slice = rest.slice(0, 3800);
    const breakAt = Math.max(
      slice.lastIndexOf("\n\n"),
      slice.lastIndexOf("\n"),
      slice.lastIndexOf(". "),
    );
    const cut = breakAt > 1200 ? breakAt + 1 : 3800;
    chunks.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) chunks.push(rest);
  return chunks;
}

export async function sendWhatsAppText(
  to: string,
  text: string,
): Promise<void> {
  const token = process.env["WHATSAPP_TOKEN"];
  const phoneNumberId = process.env["WHATSAPP_PHONE_NUMBER_ID"];
  if (!token || !phoneNumberId) {
    throw new Error("WhatsApp Cloud API non configurée.");
  }

  for (const chunk of splitWhatsAppText(text)) {
    const response = await fetch(
      `https://graph.facebook.com/${GRAPH_VERSION}/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to,
          type: "text",
          text: { preview_url: true, body: chunk },
        }),
      },
    );

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      throw new Error(
        `Envoi WhatsApp refusé (${response.status}) : ${detail.slice(0, 180)}`,
      );
    }
  }
}

/** Détection simple de la langue d'un message WhatsApp entrant. */
export function detectLanguage(text: string): SupportedLanguage {
  const value = text.toLowerCase();

  const bambara = /\b(jamana|dɔgɔkun|dowgou|ani|aw ni|i ni ce|kɛra|kera|ye|ka)\b/;
  const wolof = /\b(reew|réew|dëgg|degg|naka|sama|xam|xamuma|wax)\b/;
  const english =
    /\b(the|is|was|are|did|does|what|which|true|false|capital|country|independence)\b/;

  if (bambara.test(value)) return "bm";
  if (wolof.test(value)) return "wo";

  const englishHits = (value.match(english) ?? []).length;
  if (englishHits >= 2) return "en";

  return "fr";
}
