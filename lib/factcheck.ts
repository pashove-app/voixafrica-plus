import Anthropic from "@anthropic-ai/sdk";

export const FACTCHECK_MODEL = "claude-opus-5-5";
export const TRANSLATION_MODEL = "claude-sonnet-5-5";

export type SupportedLanguage = "fr" | "en" | "bm" | "wo";

export const LANGUAGES: {
  code: SupportedLanguage;
  label: string;
  labelEn: string;
  speech: string;
  promptName: string;
}[] = [
  { code: "fr", label: "Français", labelEn: "French", speech: "fr-FR", promptName: "français" },
  { code: "en", label: "Anglais", labelEn: "English", speech: "en-US", promptName: "English" },
  {
    code: "bm",
    label: "Bambara",
    labelEn: "Bambara",
    speech: "bm",
    promptName: "bambara (Bamanankan)",
  },
  {
    code: "wo",
    label: "Wolof",
    labelEn: "Wolof",
    speech: "wo",
    promptName: "wolof",
  },
];

export interface FactCheckSource {
  title: string;
  url: string;
  snippet?: string;
}

export type TranslationProvider = "google" | "claude" | "none";

export interface FactCheckResult {
  answer: string;
  /** Version française de référence lorsque la réponse est en langue locale. */
  originalAnswer?: string;
  sources: FactCheckSource[];
  language: SupportedLanguage;
  model: string;
  checkedAt: string;
  translationProvider?: TranslationProvider;
  translationWarning?: string;
}

export class FactCheckConfigError extends Error {}
export class FactCheckError extends Error {}
export class FactCheckRateLimitError extends Error {}

const SYSTEM_PROMPT = `Tu es « Vérif », l'assistant de vérification des faits de VoixAfrica+, un média panafricain.

MISSION
Vérifier une affirmation ou répondre à une question factuelle en recherchant des sources publiques fiables, puis expliquer clairement ce qui est vrai, faux, partiel ou non vérifiable.

MÉTHODE OBLIGATOIRE
1. Reformule brièvement la demande.
2. Recherche sur le web. Croise au moins deux sources indépendantes quand c'est possible.
3. Priorise les sources officielles : gouvernements et ministères, institutions internationales (ONU, Union africaine, UNESCO, OMS, Banque mondiale, FMI), fédérations sportives, archives nationales, instituts statistiques, médias de référence.
4. Distingue explicitement : CONFIRMÉ, FAUX, PARTIELLEMENT VRAI, NON VÉRIFIABLE.
5. Cite chaque fait important avec son URL exacte. N'invente jamais une source, une date ou un chiffre.
6. Si les sources se contredisent, explique le désaccord.
7. Si tu ne trouves pas de source fiable, dis-le franchement et explique ce qui manque.

FORMAT
- Commence par un verdict en une ligne, en majuscules.
- Explique en 2 à 5 paragraphes courts.
- Termine par une liste « Sources » avec les liens.
- Indique la date de vérification.
- Reste factuel, neutre et professionnel. Pas de spéculation.

LANGUE
Réponds intégralement dans la langue de réponse indiquée dans le message. Si cette langue est un français simplifié destiné à la traduction, utilise des phrases courtes, un vocabulaire courant, aucun jeu de mots ni expression idiomatique.`;

const TRANSLATION_PROMPT = `Tu es traducteur professionnel de VoixAfrica+, spécialisé dans les langues d'Afrique de l'Ouest.

Tu reçois un texte de vérification des faits en français simple. Traduis-le fidèlement en bambara (Bamanankan) ou en wolof, selon la langue demandée.

RÈGLES DE QUALITÉ
- Écris dans la langue réellement parlée aujourd'hui à Bamako (bambara) ou à Dakar (wolof).
- Bambara : orthographe officielle du Mali (DNAFLA) — 7 voyelles (a, e, ɛ, i, o, ɔ, u), consonnes ny, ŋ, sh ; pas de digraphes français « ou », « ss » ; les tons ne sont pas marqués dans un texte courant.
- Wolof : orthographe latine officielle du Sénégal (é/ë/à, ñ, ŋ si nécessaire), pas de transcription à la française.
- Phrases courtes. Une idée par phrase. Ordre simple : sujet, verbe, complément.
- Utilise les mots courants et les emprunts au français quand c'est ainsi que les gens parlent réellement (ex. « indépendance », « élection », « gouvernement », « ambassade », « Constitution »).
- N'invente jamais un mot. S'il n'existe pas d'équivalent courant et clair, garde le mot français tel quel (sans le déformer). C'est préférable à un mot rare ou inventé.
- Ne fabrique pas de néologisme administratif. Les noms d'institutions, de partis, de fonctions et de documents officiels restent en français.
- Relis et corrige l'orthographe avant de répondre : pas de lettre doublée ni d'accent inventé.
- Conserve les noms propres, les chiffres, les dates et les URLs tels quels.
- Ne résume pas, n'ajoute aucun commentaire, ne mets pas de titre.
- Réponds uniquement avec la traduction.

GLOSSAIRE DE RÉFÉRENCE (à utiliser quand le mot courant est bien établi)
Bambara : capitale = faaba ; indépendance = yɛrɛta ; pays = jamana ; peuple / population = mɔgɔw ; gouvernement = gɔfɛrɛnaman ; élection = vote ; président = presidan ; histoire = tariku ; loi = sariya ; guerre = kɛlɛ ; paix = here ; école = lekɔlɔ ; santé = kɛnɛya.
Wolof : capitale = péyu ; indépendance = independaas (ou « indépendance ») ; pays = réew ; population = way-dëkk ; gouvernement = gowarnomaa ; élection = voot ; président = presidaa ; histoire = taariix ; loi = sàrt ; guerre = xare ; paix = jàmm ; école = ekol ; santé = wér-gi-yaram.

Si un terme du glossaire ne correspond pas au sens de la phrase, utilise le mot français plutôt qu'un mot approximatif.`;

function anthropicClient(): Anthropic {
  const raw = process.env["ANTHROPIC_API_KEY"];
  if (!raw) {
    // En local, le SDK peut utiliser un profil `ant auth` / Claude Code.
    return new Anthropic();
  }

  // Vercel peut conserver des guillemets ou des espaces collés par erreur.
  const apiKey = raw.trim().replace(/^["']|["']$/g, "").trim();
  if (!apiKey) return new Anthropic();

  return new Anthropic({ apiKey });
}

function authErrorMessage(): string {
  const raw = process.env["ANTHROPIC_API_KEY"]?.trim() ?? "";
  if (!raw) {
    return "ANTHROPIC_API_KEY est absente. Ajoutez une clé API Anthropic dans Vercel, puis redéployez.";
  }
  if (raw.includes("sk-ant-oat")) {
    return "La valeur fournie est un jeton OAuth Claude Code, pas une clé API. Créez une clé sur console.anthropic.com → API Keys.";
  }
  return "ANTHROPIC_API_KEY est présente mais refusée par Anthropic. Vérifiez qu'il s'agit d'une clé API active (console.anthropic.com → API Keys) et que le compte dispose de crédits API.";
}

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 6;
const buckets = new Map<string, number[]>();

export function assertRateLimit(key: string): void {
  const now = Date.now();
  const recent = (buckets.get(key) ?? []).filter(
    (time) => now - time < RATE_LIMIT_WINDOW_MS,
  );

  if (recent.length >= RATE_LIMIT_MAX) {
    throw new FactCheckRateLimitError(
      "Trop de vérifications en peu de temps. Réessayez dans une minute.",
    );
  }

  recent.push(now);
  buckets.set(key, recent);

  if (buckets.size > 5000) {
    for (const [bucketKey, times] of buckets) {
      if (times.every((time) => now - time > RATE_LIMIT_WINDOW_MS)) {
        buckets.delete(bucketKey);
      }
    }
  }
}

function languageName(language: SupportedLanguage): string {
  return LANGUAGES.find((item) => item.code === language)?.promptName ?? "français";
}

function addSource(
  sources: FactCheckSource[],
  seen: Set<string>,
  title: string | null | undefined,
  url: string,
  snippet?: string,
) {
  if (!url || seen.has(url)) return;

  let host = "Source";
  try {
    host = new URL(url).hostname;
  } catch {
    return;
  }

  seen.add(url);
  sources.push({
    title: title?.trim() || host,
    url,
    snippet: snippet?.slice(0, 240),
  });
}

interface BaseResult {
  answer: string;
  sources: FactCheckSource[];
  model: string;
  refused: boolean;
}

async function fetchFactCheck(
  question: string,
  responseLanguage: string,
): Promise<BaseResult> {
  const client = anthropicClient();

  let response;
  try {
    response = await client.beta.messages.create({
      model: FACTCHECK_MODEL,
      max_tokens: 4000,
      thinking: { type: "adaptive" },
      output_config: { effort: "medium" },
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      system: SYSTEM_PROMPT,
      tools: [
        {
          type: "web_search_20260209",
          name: "web_search",
          max_uses: 5,
        },
      ],
      messages: [
        {
          role: "user",
          content: `Date du jour : ${new Date().toISOString().slice(0, 10)}.
Langue de réponse : ${responseLanguage}.

À vérifier :
"""${question}"""`,
        },
      ],
    });
  } catch (error) {
    if (error instanceof Anthropic.AuthenticationError) {
      throw new FactCheckConfigError(authErrorMessage());
    }
    if (
      error instanceof Anthropic.APIError &&
      /credit balance|billing|quota|insufficient/i.test(error.message)
    ) {
      throw new FactCheckConfigError(
        "ANTHROPIC_API_KEY est valide, mais le compte Anthropic n'a plus de crédits API. Ajoutez des crédits dans console.anthropic.com → Billing, puis réessayez.",
      );
    }
    if (error instanceof Anthropic.RateLimitError) {
      throw new FactCheckRateLimitError(
        "Le service de vérification est momentanément saturé. Réessayez dans quelques instants.",
      );
    }
    if (error instanceof Anthropic.APIError) {
      throw new FactCheckError(
        `Le service de vérification a renvoyé une erreur (${error.status}).`,
      );
    }
    throw new FactCheckError(
      "Impossible de joindre le service de vérification pour le moment.",
    );
  }

  if (response.stop_reason === "refusal") {
    return {
      answer:
        "Cette demande ne peut pas être vérifiée par l'assistant. Reformulez-la ou choisissez un autre sujet.",
      sources: [],
      model: FACTCHECK_MODEL,
      refused: true,
    };
  }

  let answer = "";
  const citedSources: FactCheckSource[] = [];
  const citedSeen = new Set<string>();
  const searchSources: FactCheckSource[] = [];
  const searchSeen = new Set<string>();

  for (const block of response.content) {
    if (block.type === "text") {
      answer += block.text;
      for (const citation of block.citations ?? []) {
        if (citation.type === "web_search_result_location") {
          addSource(
            citedSources,
            citedSeen,
            citation.title,
            citation.url,
            citation.cited_text,
          );
        }
      }
    } else if (block.type === "web_search_tool_result") {
      const content = block.content;
      if (Array.isArray(content)) {
        for (const result of content) {
          if (result.type === "web_search_result") {
            addSource(searchSources, searchSeen, result.title, result.url);
          }
        }
      }
    }
  }

  const sources = citedSources.length > 0 ? citedSources : searchSources;

  answer = stripSourcesSection(answer.trim());
  if (!answer) {
    throw new FactCheckError(
      "L'assistant n'a pas produit de réponse vérifiable. Réessayez avec une question plus précise.",
    );
  }

  return {
    answer,
    sources: sources.slice(0, 12),
    model: response.model ?? FACTCHECK_MODEL,
    refused: false,
  };
}

async function translateToLocal(
  frenchText: string,
  target: "bm" | "wo",
): Promise<{ text: string; provider: TranslationProvider; warning?: string }> {
  const googleKey = process.env["GOOGLE_TRANSLATE_API_KEY"];
  if (googleKey) {
    try {
      const response = await fetch(
        `https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(googleKey)}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            q: frenchText,
            source: "fr",
            target,
            format: "text",
          }),
        },
      );

      if (response.ok) {
        const data = (await response.json()) as {
          data?: { translations?: { translatedText?: string }[] };
        };
        const translated = data.data?.translations?.[0]?.translatedText?.trim();
        if (translated) {
          return { text: translated, provider: "google" };
        }
      }
    } catch {
      // On bascule sur la traduction Claude ci-dessous.
    }
  }

  try {
    const client = anthropicClient();
    const response = await client.messages.create({
      model: TRANSLATION_MODEL,
      max_tokens: 8000,
      output_config: { effort: "low" },
      system: TRANSLATION_PROMPT,
      messages: [
        {
          role: "user",
          content: `Langue cible : ${languageName(target)}.

Texte à traduire :
"""${frenchText}"""`,
        },
      ],
    });

    const translated = response.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("")
      .trim();

    if (translated) {
      return { text: translated, provider: "claude" };
    }
    console.error(
      "[factcheck] traduction vide, stop_reason =",
      response.stop_reason,
    );
  } catch (error) {
    console.error(
      "[factcheck] traduction locale impossible :",
      error instanceof Error ? error.message : error,
    );
  }

  return {
    text: frenchText,
    provider: "none",
    warning:
      "La traduction automatique a échoué : la réponse française est affichée à la place.",
  };
}

export async function factCheck(
  question: string,
  language: SupportedLanguage,
): Promise<FactCheckResult> {
  if (language === "fr" || language === "en") {
    const base = await fetchFactCheck(question, languageName(language));
    return {
      answer: base.answer,
      sources: base.sources,
      language,
      model: base.model,
      checkedAt: new Date().toISOString(),
    };
  }

  // Pour le bambara et le wolof : vérification en français simple (précision
  // des faits), puis traduction dédiée (Google Translate si configuré,
  // sinon Claude avec un prompt de traduction spécialisé).
  const base = await fetchFactCheck(
    question,
    "français simple (phrases courtes, vocabulaire courant, pour traduction)",
  );

  const translated: {
    text: string;
    provider: TranslationProvider;
    warning?: string;
  } = base.refused
    ? { text: base.answer, provider: "none" }
    : await translateToLocal(base.answer, language);

  return {
    answer: translated.text,
    originalAnswer: base.answer,
    sources: base.sources,
    language,
    model: base.model,
    checkedAt: new Date().toISOString(),
    translationProvider: translated.provider,
    translationWarning: translated.warning,
  };
}

/** Retire la liste « Sources » incluse par le modèle : l'interface l'affiche. */
function stripSourcesSection(answer: string): string {
  const match = answer.match(
    /\n\s*(?:\*\*)?(?:Sources|Source|References|Références)(?:\*\*)?\s*:?\s*\n/i,
  );
  if (!match || match.index === undefined) return answer;

  const before = answer.slice(0, match.index).trim();
  // On ne coupe que si le corps de la réponse reste substantiel.
  return before.length > 200 ? before : answer;
}
