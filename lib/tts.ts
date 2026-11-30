export type TtsLanguage = "bm" | "wo";

export class TtsUnconfiguredError extends Error {}
export class TtsError extends Error {}

const MAX_CHARS = 280;

/** Découpe le texte en phrases courtes (limite des moteurs vocaux locaux). */
export function splitForTts(text: string): string[] {
  const clean = text
    .replace(/https?:\/\/\S+/g, "")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/[*_#>`]/g, "")
    .replace(/\s+/g, " ")
    .trim();

  if (!clean) return [];
  if (clean.length <= MAX_CHARS) return [clean];

  const sentences = clean.split(/(?<=[.!?;:])\s+/);
  const chunks: string[] = [];
  let current = "";

  for (const sentence of sentences) {
    if ((current + " " + sentence).trim().length <= MAX_CHARS) {
      current = (current + " " + sentence).trim();
      continue;
    }

    if (current) chunks.push(current);
    if (sentence.length <= MAX_CHARS) {
      current = sentence;
      continue;
    }

    // Phrase trop longue : découpe aux virgules puis aux espaces.
    let rest = sentence;
    while (rest.length > MAX_CHARS) {
      let cut = rest.lastIndexOf(", ", MAX_CHARS);
      if (cut < 100) cut = rest.lastIndexOf(" ", MAX_CHARS);
      if (cut < 100) cut = MAX_CHARS - 1;
      chunks.push(rest.slice(0, cut + 1).trim());
      rest = rest.slice(cut + 1).trim();
    }
    current = rest;
  }

  if (current) chunks.push(current);
  return chunks.filter(Boolean);
}

export function selfHostedUrl(language: TtsLanguage): string | null {
  const key = language === "bm" ? "TTS_BAMBARA_URL" : "TTS_WOLOF_URL";
  const value = process.env[key]?.trim();
  return value ? value.replace(/\/+$/, "") : null;
}

export function ttsConfigured(language: TtsLanguage): boolean {
  if (selfHostedUrl(language)) return true;
  if (language === "bm") return Boolean(process.env["SVARA_API_KEY"]);
  return Boolean(process.env["SOYNADE_API_KEY"]);
}

export function ttsProvider(language: TtsLanguage): string | null {
  if (selfHostedUrl(language)) return "selfhosted";
  if (language === "bm") return process.env["SVARA_API_KEY"] ? "svara" : null;
  return process.env["SOYNADE_API_KEY"] ? "soynade" : null;
}

export interface SynthesizedAudio {
  audio: Buffer;
  contentType: string;
}

async function synthesizeSvara(text: string): Promise<SynthesizedAudio> {
  const key = process.env["SVARA_API_KEY"];
  if (!key) throw new TtsUnconfiguredError("SVARA_API_KEY manquante.");

  const response = await fetch("https://api.kenpathlabs.com/v1/audio/speech", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: "svara-tts-turbo",
      input: text,
      voice: process.env["SVARA_VOICE"] || "sv_4ah79xne",
      lang: "bam",
      response_format: "mp3",
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new TtsError(
      `Voix bambara refusée (${response.status}) : ${detail.slice(0, 160)}`,
    );
  }

  return {
    audio: Buffer.from(await response.arrayBuffer()),
    contentType: "audio/mpeg",
  };
}

async function readAudioResponse(
  response: Response,
  provider: string,
): Promise<SynthesizedAudio> {
  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    const data = (await response.json()) as Record<string, unknown>;
    const audioUrl =
      typeof data.audio_url === "string"
        ? data.audio_url
        : typeof data.url === "string"
          ? data.url
          : null;

    if (audioUrl) {
      const audioResponse = await fetch(audioUrl);
      if (!audioResponse.ok) {
        throw new TtsError(`${provider} : audio inaccessible.`);
      }
      return {
        audio: Buffer.from(await audioResponse.arrayBuffer()),
        contentType:
          audioResponse.headers.get("content-type") ?? "audio/wav",
      };
    }

    const base64 =
      typeof data.audio === "string"
        ? data.audio
        : typeof data.audio_base64 === "string"
          ? data.audio_base64
          : null;

    if (base64) {
      const match = base64.match(/^data:(audio\/[^;]+);base64,/);
      return {
        audio: Buffer.from(base64.replace(/^data:audio\/[^;]+;base64,/, ""), "base64"),
        contentType: match?.[1] ?? "audio/wav",
      };
    }

    throw new TtsError(`${provider} : réponse audio inattendue.`);
  }

  return {
    audio: Buffer.from(await response.arrayBuffer()),
    contentType: contentType || "audio/wav",
  };
}

async function synthesizeSelfHosted(
  text: string,
  language: TtsLanguage,
): Promise<SynthesizedAudio> {
  const base = selfHostedUrl(language);
  if (!base) {
    throw new TtsUnconfiguredError("Service TTS auto-hébergé non configuré.");
  }

  const endpoint = language === "bm" ? "/synthesize" : "/predict";
  const label = language === "bm" ? "bambara" : "wolof";

  let response: Response;
  try {
    response = await fetch(`${base}${endpoint}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        ...(language === "wo"
          ? { description: "Une voix claire, posée, adaptée à un média." }
          : {}),
      }),
    });
  } catch {
    throw new TtsError(
      `Le service vocal ${label} auto-hébergé ne répond pas (${base}). Vérifiez qu'il est démarré.`,
    );
  }

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new TtsError(
      `Le service vocal ${label} a refusé la synthèse (${response.status}) : ${detail.slice(0, 180)}`,
    );
  }

  return readAudioResponse(response, `Service ${label}`);
}

async function synthesizeSoynade(text: string): Promise<SynthesizedAudio> {
  const key = process.env["SOYNADE_API_KEY"];
  if (!key) throw new TtsUnconfiguredError("SOYNADE_API_KEY manquante.");

  const response = await fetch("https://api.soynade.ai/v1/text-to-speech", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text,
      language: "wo",
      model: "oolel-voices-v2",
      voice: process.env["SOYNADE_VOICE"] || "female-1",
      output_format: "mp3",
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new TtsError(
      `Voix wolof refusée (${response.status}) : ${detail.slice(0, 160)}`,
    );
  }

  return readAudioResponse(response, "Soynade");
}

export async function synthesizeSpeech(
  text: string,
  language: TtsLanguage,
): Promise<SynthesizedAudio> {
  if (!ttsConfigured(language)) {
    throw new TtsUnconfiguredError(
      language === "bm"
        ? "La voix bambara n'est pas activée. Démarrez le service gratuit auto-hébergé (tts-service) puis définissez TTS_BAMBARA_URL, ou ajoutez SVARA_API_KEY."
        : "La voix wolof n'est pas activée. Démarrez le service gratuit auto-hébergé (tts-service) puis définissez TTS_WOLOF_URL, ou ajoutez SOYNADE_API_KEY.",
    );
  }

  if (selfHostedUrl(language)) {
    return synthesizeSelfHosted(text, language);
  }

  const chunks = splitForTts(text);
  if (chunks.length === 0) {
    throw new TtsError("Texte vide.");
  }

  const buffers: Buffer[] = [];
  let contentType = language === "bm" ? "audio/mpeg" : "audio/wav";
  for (const chunk of chunks) {
    const result =
      language === "bm"
        ? await synthesizeSvara(chunk)
        : await synthesizeSoynade(chunk);
    buffers.push(result.audio);
    contentType = result.contentType;
  }

  return { audio: Buffer.concat(buffers), contentType };
}
